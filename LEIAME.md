# Guia de Arton para Multiversos

## v133 — Voo, nado e camuflagem no VTT; Cosmólogo: Oceano, Divinauta e limites

- **Novo no VTT:** token com Voo e Nado (da ficha, do bestiário ou à mão), marcadores 🪽 Voando e 🏊 Nadando (a régua muda), Camuflagem leve (20%) e total (50%) no ataque pelo VTT. Alvos de efeito novos: `deslv`, `desln`, `natdesl`, `camufl`, `camuft`, `camufs`.
- **Oceano** (nado = deslocamento, camuflagem leve/total submerso) e **Divinauta** (voo 18 m) agora valem sozinhos.
- **Lin-Wu** devolve os temporários no fim da cena e vale também para quem entra depois; o botão ＋ liga a iniciativa avisando o Cosmólogo; 🎲 Rolar começa o turno do 1º. **Lena** aprimorada pergunta os PM extras.
- Testes: `SMOKE_EXTRA=tests/vtt-movimento-camuflagem.mjs node tests/smoke.mjs` e `tests/mitos-cosmologo-combate.mjs`.

## v132 — Cosmólogo: ligado ao combate do VTT

- **Lin-Wu** dá PV/PM temporários sozinho quando a iniciativa é ligada (1 vez por cena) e **Thyatis** cura no início de cada turno do portador; nada mais precisa de clique.
- **Sszzaas** tira os PV do alvo e **Lena** cura os tokens selecionados, em vez de só rolar.
- **Guerreiro Estelar** soma a diferença de Int arma por arma (a que usa o atributo menor também).
- Fim da cena (iniciativa desligada) desliga Glórienn, Ragnar e Hyninn e libera Lin-Wu, Cemitério e Aharadak.
- Novo evento `arton:combate` (iniciativa ligada) e gancho `COSMV.turno` em `inicioTurno` (`vtt-combate.js`).
- Teste: `SMOKE_EXTRA=tests/mitos-cosmologo-combate.mjs node tests/smoke.mjs`.

## v131 — Mitos: poderes gerais (Combate, Destino, Magia e Tormenta)

- `js/fichas/mitos-poderes-gerais.js`: passivos, ligáveis, botões com PM e rolagem e lembretes. Os quatro de Magia estão na janela de magia (`magia-mods.js`).
- **Corrigido:** efeitos ativos restritos a uma arma valem só para ela; a contagem da Tormenta é refeita quando o pacote Mitos entra; a leitura automática do texto não desliga mais estes poderes.
- Teste: `SMOKE_EXTRA=tests/mitos-poderes-gerais.mjs node tests/smoke.mjs`.

## v130 — Mitos: classes variantes, lotes 3 e 4

- `js/fichas/mitos-variantes-2.js` (depois de `mitos-variantes.js`): General, Maquinista, Piloto, Ocultista, Punho Divino e Ninja. Com isso as vinte variantes do Mitos têm automação.
- **Metaleiro corrigido:** Magias soma Carisma nos PM (antes não somava) e o PM extra da Sinfonia da Destruição vale só a partir do 5º nível, a cada quatro.
- **Presa de Sangue** conferida contra o livro (já rodava por `barbaro.js`), sem mudança.
- **Ninja no VTT:** o Ataque Furtivo do Ninja agora funciona (1d6 a cada dois níveis; Ninjutsu baixa para d4).
- Testes: `SMOKE_EXTRA=tests/mitos-variantes-2.mjs node tests/smoke.mjs` e `tests/furtivo-ninja.mjs`.
- Quadro completo do que está e do que falta: `automacao-classes-mitos.md`.

## Mitos: Cosmólogo

- `js/fichas/mitos-cosmologo.js` (carregado depois de `mitos-classes-extra-2.js`): mão de cartas do Oráculo Divino no cartão Ataques (rolar 2d20 + 1d20 a cada quatro níveis, aprimoradas, limite de 4, Afortunado, Tirar do Monte, Trocar a Mão, Cemitério, Coringa, Sacrificar, Vínculo das Almas, Oráculos Errante e Primordial), passivos das cartas e de Guiado pelas Estrelas, Barreira de Cartas, Guerreiro Estelar e dano de Carta Prismática e Lançar as Cartas na janela 💥. Lote 2: Oráculo Errante pelo texto novo (Aharadak, Arsenal, Hyninn, Thwor), botões de próximo ataque/dano (Glórienn, Ragnar, Hyninn), Allihanna (companheiro em Parceiros), Wynna e Divinauta (magias), Concessão Oracular e Três Marias removido. Teste: `SMOKE_EXTRA=tests/mitos-cosmologo-2.mjs node tests/smoke.mjs`.
- Teste: `SMOKE_EXTRA=tests/mitos-cosmologo.mjs node tests/smoke.mjs`.
- Quadro completo do que está e do que falta: `automacao-classes-mitos.md`.

## Mitos: restos de Hemófago, Inquisidor, Penitente, Vaqueiro e Xamanista

- `js/fichas/mitos-classes-extra-2.js`: Grande Petulância e Grilhões da Alma (alvos extras), Humilhação: Abnegação (PV temporários), Deslizar na Pista (rola Acrobacia), Ameaça Veloz (+1 na margem de ameaça) e lembretes com o número já calculado (Sem Misericórdia, Carranca, Pilar Resistente, Contrição, Modão de Viola e outros).
- Teste: `SMOKE_EXTRA=tests/mitos-classes-3.mjs node tests/smoke.mjs`.
- Quadro completo do que está e do que falta: `automacao-classes-mitos.md`.

## Mitos: Vaqueiro e Xamanista

- `js/fichas/mitos-vaqueiro-xamanista.js`. Teste: `SMOKE_EXTRA=tests/vaqueiro-xamanista.mjs node tests/smoke.mjs`.

## Mitos: pendências de Hemófago, Inquisidor e Penitente

- `js/fichas/mitos-classes-extra.js`: cura da Hemofagia, Aperto Fágico, Maldição, Orbe, Explosão em Cadeia, cargas das ordens na janela 💥, ligáveis e lembretes.
- Teste: `SMOKE_EXTRA=tests/mitos-classes.mjs node tests/smoke.mjs`.

## v129 — Comidas com efeito no sono, poções e pergaminhos como itens

- **Correção:** os botões 🧪 Beber / 📜 Ler (v127) nunca apareciam na ficha nem no VTT: `window.PP` não existia (`const` não vira propriedade de `window`). Agora existe.
- **Pratos de “próximo sono”** (`js/fichas/consumiveis.js`): Prato do aventureiro (+1 PV por nível), Sopa de peixe (+1 PM por nível) e Gorlogg ensopado (os dois) entram sozinhos na recuperação dos botões de descanso da ficha e do 🏕️ Descanso do grupo, e o efeito acaba. O botão “Novo dia” do inventário não apaga esses pratos antes de dormir.
- **Tesouro → itens** (`js/fichas/gerar-itens.js`): no 🛡️ Escudo do Mestre, cada poção e cada item diverso sorteado ganha um botão ➕ que põe o item numa ficha. A poção vira “Poção de <magia>” com a magia e os aprimoramentos do livro já marcados (conferidos pelo preço T$ 30 × PM²; se não fecharem, o item avisa na descrição). Magias fora do catálogo viram item comum. O botão não vai para o chat da mesa.
- **Origens:** origens com poção ou pergaminho nos itens iniciais (Turista da Academia, Plebeu Arcano, Aprendiz de Drogadora, Escriba…) ganham 🎁 Receber itens: escolha as magias (“três pergaminhos de magias arcanas de 1º círculo”) e tudo entra no inventário.
- **Bandoleira de poções e Organizador de pergaminhos:** no cartão de ataques, “Saque rápido” marca quais estão vestidos. Vestidos, sacar poção, item alquímico ou pergaminho é ação livre; senão, ação de movimento. O custo do saque aparece ao usar o item e no registro de rolagens.
- Teste: `SMOKE_EXTRA=tests/sono-gerar.mjs node tests/smoke.mjs`.
- Ainda de fora: duração automática de efeitos temporários (poções, condições) por rodada.

## v128 — Arcanista, Guerreiro, Inventor e alquímicos

- `js/fichas/classe-comum.js`: molde dos módulos de classe (botões de uso com PM, lembretes e ações).
- `js/fichas/guerreiro.js`: Defesa Estratégica, Solidez e Especialização em Armadura somam sozinhas; Durão, Tornado de Dor, Golpe de Raspão, Bloqueio Brutal, investidas e demais custos em PM; Recuperar Fôlego, Estrategista Inspirador e Resiliência Marcial (RD cumulativa).
- `js/fichas/arcanista.js`: Familiar Sapo (PV) e Rato (Fortitude) somam sozinhos; Corvo (2 dados), Coruja, Trama Célere, Magia Performática e lembretes. Na janela de lançar: Arcano de Batalha, Familiar Coruja, Magia Performática e 11 catalisadores novos (`magia-mods.js`).
- `js/fichas/inventor.js`: Couraceiro e Blindagem (Int na Defesa); Invenção Potente, Ativação Rápida, Catalizador Instável, Explicação Científica etc.
- Alquímicos: CD própria do item (10 + metade do nível + atributo; Granadeiro usa Int); opções Alquimista Exímio, Alquimia Arcana, Invenção Potente, Saraivada, Mistura Fervilhante e Infusão Distante na janela do 🧪; Óleo de besouro; `consumiveis.js` ganha Essência de mana, Pó azul (recuperam PM), Analgésico, elixires, pós e 7 venenos de condição.
- Teste: `SMOKE_EXTRA=tests/classes-novas.mjs node tests/smoke.mjs`.

## v127 — Poções e pergaminhos automáticos

- `js/fichas/pergpoc.js`: botão 🧪 Beber / 📜 Ler no inventário (ficha e mini-ficha do VTT) para itens feitos na 🔨 Fabricação ou chamados "Poção de …" / "Pergaminho de …" com magia do catálogo.
- Abre a janela de lançar magia em modo item: não gasta PM nem contadores, aprimoramentos fixos do item (já pagos na fabricação), CD de quem usa (campo "Bônus na CD" para ajustar); ao confirmar, gasta 1 unidade. Cancelar não gasta nada.
- `magia-janela.js`: `mjLancar(f,p,depois,{livre,ap})`.
- Teste: `SMOKE_EXTRA=tests/pergpoc.mjs node tests/smoke.mjs`.

## v126 — Paladino e Santo

- `js/fichas/paladino.js`: Aura Sagrada e Ladainha sustentadas, Égide, Bloqueio, Vingador, julgamentos restantes, Mártir, Sacrifício e Orar.

## v125 — Nobre e Burguês

- `js/fichas/nobre.js`: Palavras Afiadas, ações com PM, Poder Monetário, magias simuladas, Defesa por Carisma; Orgulho com Linhagem Distinta.

## v124 — Atleta

- Arremesso Atlético, Poderio Muscular (Primor Atlético), lembretes do Corpo Ideal e do Mais Alto e Mais Rápido; nível de lutador certo em multiclasse.

## v123 — Automáticos do lutador

- `js/fichas/lutador.js`: dano da Briga por nível e tamanho; Sarado (PV), Braços Calejados, Corpo Ideal, Mais Alto e Mais Rápido; botões, contadores de cena e combinações; linhas novas na tabela de rolagem.
- Teste: `SMOKE_EXTRA=tests/lutador.mjs node tests/smoke.mjs`.

## v122 — Automáticos do ladino

- Ataque Furtivo Letal (sufixo de dado `af`), Delinquente (passo de dano), CD do Truque de Mestre, escolha de magias com regras (Truques do Ofício incluso) e O Grande Golpe.

## v121 — Ladino e Ventanista

- `js/fichas/ladino.js`: ações com PM, lembretes e truques; linhas novas na tabela de rolagem.

## v120 — Companheiro animal e o restante do druida

- `js/fichas/companheiro.js`: tipos e graus (7º/15º), segundo tipo, lendário, aberrante, elemental, póstumo; ações e linhas de dano; magias aprendidas; lembretes; Forma Primal.

## v119 — Variantes do druida

- Polimorfo passa a ver a Forma Selvagem; Couraça, Polimorfia Real, Predador Primal e Faro (margem). Ermitão: terrenos, Temperado pelo Clima, Vínculo com a Terra, Eixo de Pedras. Formas e poderes do suplemento.

## v118 — Druida

- `js/fichas/druida.js`: Forma Selvagem e formas especiais, ativáveis, usos com custo em PM e RD do Aspecto do Inverno, +PM do Xamã Místico; Força dos Penhascos (+2 Fortitude) na tabela.
- Os bônus de cada animal são preenchidos na ficha.

Abra `index.html` no navegador (não precisa de servidor). Os dados ficam salvos no próprio navegador (localStorage).

## v117 — Clérigo, Usurpador e Frade: o que faltava

- Dádiva da Fé, sacrários restantes e demais ações em `js/fichas/clerigo.js`; Mago Branco e Versiculário na janela de magia; ofícios do Frade na tabela.
- Teste: `SMOKE_EXTRA=tests/clerigo.mjs node tests/smoke.mjs`.

## v116 — Atributos das armas naturais

- Na janela da arma natural dá para escolher o atributo do ataque e o do dano (antes era sempre Força no dano e o da Luta no ataque). Armas já criadas não mudam.
- Teste: `SMOKE_EXTRA=tests/arma-natural.mjs node tests/smoke.mjs`.

## v115 — Clérigo, Usurpador e Frade

- `js/fichas/clerigo.js`: botões com rolagem própria (Canalizar, Missas, Sacrários etc.); Erudição, Dizimar infiéis e Arma Divina na tabela de rolagem.

## v114 — Cavaleiro e Vassalo

- `js/fichas/cavaleiro.js`: posturas, Paixões, ações, passivos, concessões e escolhas do Vassalo; linhas novas na tabela de rolagem.

## v113 — Caçador e Seteiro

- Marca da Presa, armadilhas, ervas, companheiro e passivos em `js/fichas/cacador.js`; linhas novas na tabela e em Ações extras.
- Correção: nível do Seteiro na Marca da Presa.
- Teste: `SMOKE_EXTRA=tests/cacador.mjs node tests/smoke.mjs`.

## v112 — Bucaneiro e Duelista

- Ações, passivos e rerrolagem em `js/fichas/bucaneiro.js`; linhas novas na tabela de rolagem e em Ações extras.
- Correções: Duelo do Duelista e linhas por escola de duelo.
- Teste: `SMOKE_EXTRA=tests/bucaneiro.mjs node tests/smoke.mjs`.

## v111 — Bardo e variantes: o que faltava

- Correções: Mestre dos Sussurros, Lendas e Histórias, Espada Encantada, Maculelê e Cordão de Ouro não apareciam na tabela de rolagem.
- Linhas-gatilho: Golpe Mágico, Lembrete Mortal, Chute Relâmpago, Jogo da Morte, Bravado e Dança Defensiva (gastam cargas), Estrela Talentosa; Magificação já vem marcada.
- Cargas magimarciais automáticas, descanso (Canção de Ninar/Fogueira, História de Acampamento), Festejos/Folia, Músico de Convés, Groupies, instrumento da arma canora, Adereço Musical e condições das músicas nos tokens.
- Novos recursos de linha: `auto` (já vem marcada) e `faz(f, linha)` (recebe a opção escolhida).
- Teste: `SMOKE_EXTRA=tests/bardo.mjs node tests/smoke.mjs`.

## v110 — Pastas arrastadas para os mapas do VTT

- Solte pastas ou imagens do computador na área 🖼️ Mapas: as pastas e subpastas são criadas com os mesmos nomes (as de mesmo nome são reaproveitadas). Botões 📂 Importar pasta e 📥 em cada pasta.
- Biblioteca em seções, com as imagens em grade.
- Teste: `SMOKE_EXTRA=tests/importar-pasta.mjs node tests/smoke.mjs`.

## v109 — Bárbaro: o que faltava

- Nova linha-gatilho na janela de rolagem (`faz`, `so` e `nota` calculada em `tabela-poderes.js`): marcar e rolar executa o efeito (Sede Sanguinária, Investida Imprudente, Beberrão, ancestrais).
- Beberrão Selvagem (preparado e 3 cargas), elemento da Fúria Elemental e imunidade das Tatuagens, condições dos brados nos tokens, curas no início do turno, Tatuagens e Absorver Intenções automáticos.
- Correções: Esquiva Sobrenatural do bárbaro, Crítico Brutal e Golpe Poderoso em arco, nível das variantes na Fúria.
- Teste: `SMOKE_EXTRA=tests/barbaro-2.mjs node tests/smoke.mjs`.

## v108 — Bardo e variantes

- Músicas, Inspiração, cargas magimarciais e passivos (`js/fichas/bardo.js`); linhas novas em `tabela-poderes.js`.
- Teste: `SMOKE_EXTRA=tests/bardo.mjs node tests/smoke.mjs`.

## v107 — Bárbaro e variantes

- Fúria, brados, Vigor Primal e demais ativáveis na ficha; passivos (Pele de Ferro/Aço, Rigidez Selvagem, RDs, PM) e novas linhas na janela de rolagem (`js/fichas/barbaro.js`, `tabela-poderes.js`).
- Magias dos animais totêmicos, efeitos que duram 1 turno, fortificação, Evasão mágica e Briga do Pugilismo Tribal.
- Teste: `SMOKE_EXTRA=tests/barbaro.mjs node tests/smoke.mjs`.

## v106 — Limitações resolvidas

- Espírito Animal: PM extra, tipo de dano e ataque extra. Jogada Decisiva: uma vez por dia.
- Arma Juramentada e Sacramentada (escolha na ficha), Sentença Dobrada, Poder Sem Limites, Paladino do Reino.
- Abraço da Fênix (RD fogo), imunidades de Coragem Total e Dom da Esperança, efeitos em token para julgamentos e reações.

## v105 — Segunda leva de poderes

- Botões: Escudo Sagrado, Julgamentos, Espírito Animal, auras, reações e ganhos de PM temporário.
- Linhas na rolagem: Beleza Protetora, Jogada Decisiva, Inimigo dos Deuses, Kiai Divino.
- Perícias escolhidas (Conhecimento Enciclopédico, Biblioteca Divina), parceiros (Companheiro Celeste/Silvestre, Égide dos Mares) e invocações (Tropas Goblinoides, Legião Tapistana).

## v104 — Mais poderes de paladino e concedidos

- Botões na ficha: Percepção Temporal, Barreira de Coral, Despertar do Gigante, Músculos Divinos, Poder Oculto e Toque de Não Vida.
- Automáticos: RD de Bênção do Frio, Fulgor Solar e Habitante do Deserto; PV por Sabedoria (Dom da Esperança); Mordida de Víbora; Golpe Divino com arco (Arquearia de Outrora); magias ensinadas por poderes (com “Efeitos automáticos” ligado).

## v103 — Armas da Selvageria automatizada

- Botão para Abençoar Arma em todas as armas naturais (3 PM): passo de dano, Sabedoria se for maior, até o fim da cena (`js/fichas/selvageria.js`).
- Golpe Divino com arma natural e Arma Sagrada já usa d12.

## v102 — Visual novo dos escudos de Valkaria, Guerra Artoniana, Vectora e do Escudo do Mestre

- Mesmo padrão do Coração de Rubi: grupos coloridos, aventuras e desafios numerados, índice em cada trecho, CDs realçadas e fichas em cartão com copiar (`js/escudo-visual.js`, `css/escudo-visual.css`).
- Vectora: grupos coloridos e setores numerados. Escudo do Mestre geral (VTT e aba Regras): referência rápida e cada ferramenta em grupos que abrem e fecham.

## v100 — Visual novo do Coração de Rubi

- CdR com grupos coloridos, aventuras numeradas, índice em cada trecho, missões do mural em cartões, fichas formatadas com copiar; tabelas não cortam mais o texto.

## v99 — Visual novo do O Segredo de Ranthur

- SdR organizado em grupos com ícone e cor (Campanha, três arcos, Missões secundárias, NPCs), índice de locais em cada trecho, fichas formatadas com botão de copiar e busca em cartões.

## v98 — Bênçãos Vampíricas do Dampíro

- Com o Mitos ligado, o Dampíro ganha o botão "Escolher Bênção Vampírica" (todas menos Drenar Sangue). As extras por patamar são opcionais, no lugar de um poder de classe.

## v97 — Regras da campanha do jogador minimizável

- Na tela da campanha, o cartão "⚖️ Regras desta campanha" dos jogadores abre e fecha no título e lembra a escolha no aparelho.

## v96 — seção 🍺 Homebrew

- Aba ⚖️ Regras: Mitos, Prazeres de Arton, Prazeres Secretos e O Segredo de Ranthur ficam numa seção minimizável (`js/homebrew.js`).
- Prazeres Secretos aparece ali com o cofre fechado; marcar pede a senha (os 6 cliques no canto continuam funcionando).
- O Segredo de Ranthur ganhou liga/desliga (botão 🔮 SdR do VTT e fichas em Ameaças; ligado por padrão, vale por aparelho).

## 🌟 Tema de Glória (Deuses Menores)
- Nova seção em 🎨 Temas. Para outro deus menor: paleta em `css/temas-deuses-menores.css`, símbolo e efeitos em `js/deuses-menores-fx.js`, e o nome em `SKINS` e `MENORES` (`js/temas.js`).

## 🔒 Poderes travados por requisito
- O catálogo de poderes da ficha esconde o que a ficha não pode pegar por nível, classe, raça ou divindade (atributos, perícias e outros poderes não são conferidos); “Mostrar bloqueados por requisito” exibe o motivo e permite adicionar mesmo assim. O Compêndio tem o mesmo filtro, desligado por padrão. Variantes de classe: `NV_VARIANTES` em `js/fichas/render.js`.

## 🐾 Mais invocações (`js/invocacoes-poderes.js`)
- A janela 🐾 lista os poderes e magias de invocação da ficha, cada um com suas opções (tipo de parceiro, montaria, familiar, elemento, tamanho, PM extra).
- Magias abrem a janela de magia (PM e aprimoramentos); poderes descontam o PM. Fica de fora: Domar Criatura (controla uma criatura que já está na cena).

## 🆕 Ajustes recentes
- **🔄 Aviso de atualização (`js/atualizacao.js`, `version.json`):** a cada publicação, `tools/stamp-versions.mjs` grava a versão do site. Quem está com a página aberta é avisado (checagem a cada 5 min e ao voltar para a aba) e pode recarregar. Não precisa fazer nada à mão.
- **🎲 Dano com a notação dos macros (`js/fichas/base.js`, `calc.js`, `rolmod.js`, `automacao.js`):** o dano de arma, a janela de modificadores e as calculadoras aceitam `3d6e5`, `1d6!`, `r1`, `kh/kl/dl/dh`. No 🎯 valor máximo as explosões não contam; média/mín./máx. da calculadora também não as incluem.
- **⚡ VTT mais leve (`js/vtt-visao.js`, `js/vtt.js`, `js/vtt-barras.js`):** névoa e luz só são recalculadas quando algo muda; menos canvases intermediários; luzes fora da tela são ignoradas; a memória da névoa é salva sem travar. Novo botão **⚡ Desempenho** (grupo Mesa): Automática, Alta, Média ou Leve, salvo por aparelho.
- **💡 Luz livre, intensidade e Ctrl+Z (`js/vtt-visao.js`, `js/vtt-combate.js`, `js/vtt.js`, `tests/luz.mjs`):** a luz fica no ponto clicado (sem encaixe na grade); intensidade de 10 a 200% nas luzes do mapa e dos tokens; **Ctrl+Z** cancela o arraste em andamento e desfaz luzes (criar, apagar, ligar, intensidade) e mapas (mover, redimensionar, tirar), mesmo com o foco nos controles das janelas.
- **💡 Luzes mais vivas (`js/vtt-visao.js`):** em cena escura, a luz agora clareia o próprio mapa sem deixar um véu leitoso, e para o mestre a névoa semitransparente não cobre mais as áreas acesas.
- **🧩 Vários mapas de uma vez no VTT (`js/vtt.js`, `tests/mapas.mjs`):** na ferramenta 🧩 Mapas (M), **Shift/Ctrl + clique** marca ou desmarca, **Shift/Ctrl + arrastar** faz um laço (entra o mapa com o centro dentro) e arrastar um dos marcados move todos; mapas travados ficam parados. **Delete** tira os marcados da cena e **Esc** desmarca. No Mac, vale também o ⌘.
- **🩸 Automação de combate (`js/auto-combate.js`):** o dano em área desconta a RD (há uma caixa para desligar) e o fogo contínuo também; **Sangrando** testa Constituição CD 15 no início do turno; personagem que cai a 0 PV fica inconsciente e sangrando, qualquer cura estabiliza e o limite de morte é avisado; botão direito traz **Apagar o fogo** e **Estabilizar**; **munição** é gasta a cada ataque (equipe a que quer usar; desligar: `armMunicao.liga(false)`); **manobras** vencidas aplicam a condição; mais 18 poderes com efeito automático. Teste: `SMOKE_EXTRA=tests/combate.mjs node tests/smoke.mjs`.
- **📜 Várias origens e complicações:** botão **＋ Origem** na ficha (substitui o ajuste da 2ª origem) e **＋ Outra complicação** na aba ⚖️ Regras da ficha, cada uma com sua superação. Fichas antigas são convertidas sozinhas.
- **🗓️ Calendário de Arton (`js/calendario.js`, `css/calendario.css`, `supabase/calendario.sql`):** aba **Calendário** e botão na barra esquerda do VTT, com data e hora, 12 meses de 30 dias, Dias de Nimb (juntos no fim de um mês), lua Vitália, estações, clima por região, datas festivas e eventos do mestre (visíveis ou ocultos, com repetição). **Novo dia** também avança a data. Em **Ajustes da mesa → Calendário personalizado** o mestre define meses, semana, luas, estações e Dias de Nimb. Em campanhas online, **rode o `supabase/calendario.sql`** (ou o `00-tudo.sql`) no SQL Editor do Supabase.
- **📥 Importar ficha do Foundry VTT (`js/fichas/foundry.js`):** no Foundry, botão direito no personagem → **Exportar Dados**; no site, **Fichas → ⇪ Importar** e escolha um ou vários `.json` (sistema tormenta20). Vêm atributos, classes, raça, origem, divindade, perícias e ofícios, proficiências, RD, inventário, poderes, magias, parceiros e efeitos permanentes. O que existe no catálogo usa a versão do site; o resto entra como personalizado, com o texto do Foundry (sem automação). Ao final, um resumo mostra o que conferir.
- **✨ Magias de 5º círculo (`js/efeitos-magia.js`, `js/fichas/calc.js`):** **Aura Divina** soma o aprimoramento; **Barragem elemental** e **Fúria do Panteão** rolam cada efeito separado; **Mata-Dragão** rola +1d12 a cada 12; **Toque da Morte** soma o +10; **Palavra Primordial** ganhou Cegar e Matar; novas automações de **Aprisionamento**, **Invulnerabilidade**, **Katana Celestial**, **Lágrimas de Wynna**, **Legião**, **Possessão**, **Reanimação Impura**, **Réquiem** (penalidade cumulativa), **Segunda Chance** e **Semiplano**.
- **✨ Magias de 4º círculo (`js/efeitos-magia.js`, `js/fichas/calc.js`, `js/fichas/magia-janela.js`):** corrigido o dano de **cólera de azgher**, **Desintegrar**, **Relâmpago Flamejante de Reynard** (opções separadas), **Sonho**, **Muralha de Ossos** e das versões que trocam o dano (**Talho Invisível de Edauros**, **Erupção Glacial**); novas automações de **Transformação em Dragão**, **Visão da Verdade**, **Libertação**, **Forma Etérea**, **Controlar a Gravidade** (reduzir), **Manto de Trevas**, **Assassino Fantasmagórico**, **Marionete**, **Mão Poderosa de Talude**, **Muralha de Ossos**, **Terremoto**, **Sonho** e **Conceder Milagre**; **Missão Divina** não sai no fim da cena e está com a descrição completa.
- **✨ Magias de 3º círculo (`js/efeitos-magia.js`, `js/fichas/calc.js`):** **Anular a Luz** dá Defesa aos aliados; **Dispersar as Trevas** dá RD de trevas 10; **Transformação de Guerra** aumenta os PV temporários e dá RD 10 pelos aprimoramentos, sem somar dano extra na janela; **Lança Ígnea de Aleph** não soma mais o dano das chamas no golpe; aprimoramentos de duração (um dia, permanente) sobrevivem ao fim da cena; PV temporários saem junto com a magia; novas automações da estátua de **Pele de Pedra**, **Sopro da Salvação**, chamas da **Lança Ígnea** e dano por turno de **Ferver Sangue**.
- **✨ Magias de 2º círculo e durações (`js/efeitos-magia.js`, `js/vtt-combate.js`):** magias de 1 rodada/turno voltam a expirar; relançar uma magia ativa atualiza os aprimoramentos; corrigidas Campo de Força, Máquina de Combate, Couraça de Allihanna, Círculo da Justiça, Desespero Esmagador, Raio Solar, Controlar Madeira, Rogar Maldição, Crânio Voador e Físico/Mente Divina; novas automações de Aparência Perfeita, Metamorfose, Miasma Mefítico, Tempestade Divina, Flecha Ácida, Aura de Morte e Purificação.
- **✨ Condições dos aprimoramentos de 1º círculo (`js/efeitos-magia.js`):** Amedrontar, Sono, Raio do Enfraquecimento, Distração Fugaz, Bofetada de Nimb, Leque Cromático, Teia, Controlar Plantas e Flecha de Luz agora mudam a condição ou a duração.
- **✨ Correções em magias de 1º círculo (`js/efeitos-magia.js`):** **Caminhos da Natureza** soma +3 m por aprimoramento; **Primor Atlético** dá +9 m; aprimoramentos de **Infortúnio de Sszzaas**, **Toque de Megalokk**, **Proteção Divina**, **Euforia de Valkaria**, **Voz da Razão**, **Paixão de Marah** e **Futuro Melhor** passam a valer.
- **🛡️ Assistente do mestre e permissões (`js/papeis.js`, `supabase/papeis.sql`):** o mestre promove jogadores e marca o que assistente e jogador podem fazer. **Rode o `supabase/papeis.sql` no SQL Editor do Supabase.** Jukebox continua só do mestre.
- **💎 Gema de Força e 🐉 Coração de Dragão (`js/data/ameacas.js`):** item novo na loja (sem preço, pois não é fabricável) e poder geral novo (+2 PV e +2 PM automáticos), de Ameaças de Arton.
- **💧 PM na tabela e janelas compactas (`js/chat.js`, `js/fichas/rolmod.js`, `js/fichas/tabela-poderes.js`, `css/rolmod.css`, `css/magia-janela.css`):** escolher o gasto na lista já marca a linha; efeitos que duram a cena (Marca da Presa etc.) continuam com a lista para manter de graça ou pagar outra opção; o “gasto: −X PM” anotado na rolagem não é mais cobrado de novo pela mini-ficha; janelas de rolagem e de magia menores.
- **🎯 Requisitos conferidos pelo VTT (`js/fichas/tabela-requisitos.js`):** a tabela mostra (já marcadas) só as linhas cujo requisito está cumprido: tipo de arma e armas/escudo equipados, estado do alvo marcado (caído, desprevenido, vulnerável, flanqueado, maior, ferido), atirar em alvo em corpo a corpo, seus PV, rodada, iniciativa e Fúria ativa. Sem token ou alvo, vale a regra do efeito ✨. Corrigido: flanqueio no ataque pela mini-ficha e condições descontadas duas vezes na mini-ficha.
- **✨ Magias e poderes situacionais só depois de aplicados (`js/efeitos-magia.js`, `js/fichas/tabela-poderes.js`, `js/vtt.js`, `css/chat.css`):** magias não aparecem mais na tabela de rolagem só por estarem na ficha. Elas e os poderes de situação momentânea (contra magia, em festas, durante a missa, flanqueando etc.) entram quando o efeito ✨ é arrastado (ou clicado) para o token ou a mini-ficha. A mini-ficha lista esses efeitos no topo das abas Resumo, Poderes e Magias. Linhas com custo, escolhas fixas (arma escolhida, tipo de arma, troca de atributo), itens e situações gerais continuam como antes. Jogadores agora conseguem soltar o efeito no token em mesas na nuvem.
- **⚡ Ações extras (`js/fichas/acoes-extra.js`):** botões na aba Principal e no Resumo da mini-ficha do VTT para **Mordida**, **Chifres**, **Ataque com Escudo**, **Arremessar Escudo** (Escudo Heroico), **Investida com Escudo**, **Frenesi**, **Trocação**, **Trespassar**, **Revide**, **Aparar** e **Ripostar**, e dano de reação de **Arma Espiritual** e **Armadura Elemental**. O PM é cobrado quando a rolagem sai.
- **🎲 Vantagem, ignorar RD, rerrolar e troca de atributo na tabela:** **Concentração de Combate**, **Orientação** e **Lupa** ligam a Vantagem; **Punhos de Adamante**, **Romper Resistências** e **Golpe Demolidor** reduzem a RD descontada pelo 💀 e pelo botão 🛡 do VTT; **Destruidor** rerrola 1 e 2; **Acuidade com Arma**, **Armeiro**, **Balística**, **Arremesso Potente**, **Fé Guerreira** e **Audácia** (com Grogue rubro) somam a diferença da troca; **Pão de Thwor** aparece como lembrete.
- **🎯 Mais poderes e distinções na tabela (`js/fichas/tabela-poderes.js`):** **Fogo e Aço**, **Lâminas Feéricas**, **Ataque Corrupto**, **Gritar Ordens** e **Instrução marcial** entraram na janela de rolagem; **Fúria Titânica** dobra o bônus da Fúria e **Inspiração Marcial** leva a Inspiração para o dano (PM pago uma vez). Linhas sem custo não mostram mais “0 PM”.
- **🎯 Mais poderes automáticos (v139) (`js/fichas/tabela-poderes.js`, `js/fichas/rolmod.js`):** **Exterminar Presa** marca a Marca da Presa como ×crítico; **Talho Tenebroso** multiplica o próprio dado; **Lança da Princesa** e **Lança da Justiça** (2d12 no lugar do 1d8, ×crítico contra mortos-vivos) entraram na tabela.
- **💬 Rolagens em linhas (v138) (`js/chat.js`, `js/fichas/base.js`, `js/fichas/rolmod.js`, `js/vtt.js`, `css/chat.css`, `css/fichas.css`):** fórmula, dados e cada modificador aparecem um embaixo do outro, com letra menor que acompanha a largura do chat.
- **🔎 Arrastar da Consulta para a ficha (v137) (`js/vtt-busca.js`, `js/vtt-multi.js`, `css/vtt-busca.css`):** arraste um resultado até a mini-ficha ou um token (ou toque em **＋**) para adicionar item, poder, magia, parceiro, raça, origem ou classe.
- **🎯 Automação: dados que multiplicam no crítico (v136) (`js/fichas/automacao.js`, `js/fichas/tabela-poderes.js`):** em **＋ Efeito… → Dados multiplicam no crítico**, escolha o poder (ou linha da tabela) cujos dados multiplicam, a que armas vale e, se quiser, uma condição em **Só quando**. Se o poder escolhido não tiver linha com dados, ela é criada sozinha (dados lidos da descrição ou do campo **Dados**).
- **🎯 Dados que multiplicam no crítico (v135) (`js/fichas/tabela-poderes.js`, `js/fichas/rolmod.js`, `js/fichas/base.js`, `js/vtt.js`, `js/vtt-menu.js`):** cada linha da tabela que soma dados no dano ganhou a caixa **×crítico**. **Tiro de Abate** (após mirar) marca sozinho a Marca da Presa; **Flagelo Elemental** marca o Combate Elemental e oferece +1 no multiplicador após magia de 4º/5º círculo.
- **🎲 Passos de dano nas linhas da tabela de rolagem (v134) (`js/fichas/tabela-poderes.js`, `js/fichas/rolmod.js`):** **➕ Adicionar linha à tabela** agora tem o campo **Passos de dano** (−2 a +3) nas janelas de dano e de ataque + dano; a prévia “Vai rolar” mostra o dado já alterado. No VTT, uma linha de passo não apaga mais os passos vindos de efeitos do token.
- **💬 Enviar texto ao chat + ataques na barra de atalhos (`js/chat-texto.js`, `js/vtt-hotbar.js`, `js/vtt.js`, `js/chat.js`, `js/compendio.js`, `js/fichas/render.js`, `css/chat.css`):** (1) em **Compêndio** (poderes, magias, classes, raças, origens, parceiros) e nos **poderes, magias e itens da ficha** há o botão **💬 Enviar ao chat**: manda a descrição completa como mensagem da mesa, em letra menor e com rolagem própria (texto longo vira várias mensagens). Usa a tabela `rolagens` já existente, sem SQL novo. (2) na **mini-ficha do VTT**, os **ataques da aba Resumo (⚔)** podem ser **arrastados para a barra de atalhos**; ao soltar, escolha **🎲 Ataque e dano** ou **🎯 Só o ataque**. A opção pode ser trocada depois em ✎ do espaço. Ao usar, o atalho segue o ataque pelo id, então continua certo se a arma mudar de posição.
- **🎲 Tabela de bônus da rolagem: +128 poderes (`js/fichas/tabela-poderes.js`):** ataque, dano, margem de ameaça, perícias e resistências de poderes do catálogo que faltavam. A tabela agora é separada em **Sempre valem** (já marcados), **Dependem da situação** e **Gastam PM, PV ou carga**. Segunda leva: +106 poderes de Mitos, distinções e outros pacotes; os que pedem perícia (Deformidade, Esperteza Vulpina etc.) têm a escolha na própria tabela, salva na ficha (✎ para trocar). Janela de rolagem redesenhada, mais compacta.
- **⚔️ Escudo do Mestre de Guerra Artoniana no VTT (v133) (`js/guerra.js`, `css/guerra.css`, `js/data/guerra-texto.js`, `tools/gerar-guerra-texto.mjs`, `tests/guerra.mjs`; botão em `js/vtt-barras.js`, carimbo em `tools/stamp-versions.mjs`):** novo botão **⚔️ Guerra** (só o mestre, grupo Referência) abre uma janela flutuante igual à de Rubi com o **texto original completo** do livro (≈ 1,3 MB, baixado só ao abrir um grupo ou buscar), na ordem impressa e com a página de cada trecho. Grupos: **Campanha e como conduzir** (prefácio, introdução, guia), **Arco 1**, **Interlúdio**, **Arco 2**, **Arco 3**, **Apêndices** (domínios, batalhas, criaturas por ND) e **Fichas de criaturas e NPCs** (índice por aventura). Cada aventura abre em cenas, que só são desenhadas quando abertas; fichas viram blocos recolhíveis, com botão 📖 quando existe a ficha pronta (aba 🐉 Ameaças). Busca no texto com trecho destacado e “📜 Abrir a seção”. O arquivo de dados é gerado por `node tools/gerar-guerra-texto.mjs <Guerra_Artoniana.pdf.txt>`; **não edite à mão**. Limite: o texto vem da extração automática do PDF, então em páginas de duas colunas alguns trechos e linhas de fichas podem sair fora de ordem ou picotados (as fichas prontas estão certas).
- **❤️‍🔥 Escudo de Coração de Rubi: os 8 grupos de volta, agora com o texto original do livro (v132) (`js/rubi.js`, `tests/rubi.mjs`):** **Campanha e como conduzir** (introdução), **Yuvalin**, **Aventuras** (as 6, por parte, cena e área), **Desafios** (com contador), **Tabelas e rolagens** (rolagem e salto), **Itens e tesouros**, **Elenco de NPCs** (seções de NPCs de cada aventura + índice de ameaças) e **Parceiros**. Os grupos de texto baixam `js/data/rubi-texto.js` só ao abrir. Em desafios, tabelas, itens e parceiros, cada item tem o **📜 texto original da página** do livro (carrega ao abrir). Substitui a v131.
- **❤️‍🔥 Escudo de Coração de Rubi enxuto (v131) (`js/rubi.js`, `tests/rubi.mjs`):** os grupos de conteúdo resumido (campanha, Yuvalin, aventuras e cenas, itens, elenco, parceiros) saíram, porque o **📜 Texto completo do livro** os substitui (agora o primeiro grupo). Ficam as ferramentas de mesa: **⏱️ Desafios com contador de sucessos** e **🎲 Tabelas, rolagens e salto sobre Yuvalin**. A busca procura no texto completo, nos desafios, nas tabelas e nas fichas. Os dados resumidos (`js/data/rubi.js`, `rubi-b.js`) continuam no projeto, só não aparecem mais.
- **📜 Texto completo de Coração de Rubi no Escudo do Mestre (v130) (`js/data/rubi-texto.js`, `tools/gerar-rubi-texto.mjs`, `js/rubi.js`, `css/rubi.css`, `tools/stamp-versions.mjs`, `tests/rubi.mjs`):** novo grupo **📜 Texto completo do livro** na janela ❤️‍🔥, com o texto integral da Jornada Heroica (introdução, Yuvalin, as 6 aventuras com partes, cenas, áreas e NPCs, e o apêndice de ameaças), com a página impressa de cada trecho e as fichas de criatura como saem do livro (as que já existem na aba 🐉 Ameaças ganham o botão 📖). O arquivo de dados (≈ 480 KB) só é baixado quando o grupo é aberto ou o mestre usa a busca, e cada seção só é desenhada ao abrir. A **busca** do escudo agora também procura no texto do livro (trecho destacado + botão “Abrir a seção”). `rubi-texto.js` é gerado, não edite à mão: `node tools/gerar-rubi-texto.mjs <Coracao_de_Rubi.pdf.txt>`. O texto vem da extração do PDF: em páginas de duas colunas alguns trechos podem sair fora de ordem.
- **❤️‍🔥 Escudo do Mestre de Coração de Rubi no VTT (v129) (`js/rubi.js`, `js/data/rubi.js`, `js/data/rubi-b.js`, `css/rubi.css`, `tests/rubi.mjs`; botão em `js/vtt-barras.js`):** igual ao ☁️ Vectora, mas da Jornada Heroica inteira. Botão **❤️‍🔥 Rubi** (só o mestre) no grupo **Referência** da barra da esquerda abre uma janela arrastável, redimensionável e minimizável, com busca e **▾ Tudo / ▸ Tudo**:
  - **🎨 Dados 3D combinando com o tema (v125) (`js/dados3d.js`, `js/temas.js`, `index.html`):** cada tema agora tem um **material** próprio nos dados: **metal escovado** (Steampunk, Ferro, Realeza, Egito, Azgher…), **pedra rúnica** (Castelo, Suméria, Maia, Marte…), **mármore** (Roma, Olimpo, Marah, Lena), **cristal** (Gelo, Vitral, Maré, Oceano…), **neon** com arestas e números brilhando (Neon, Cyberpunk, Synthwave, Terminal…), **madeira** (Taverna, Grimório, Floresta…), **osso** (Caverna, Megalokk), **papel/tinta** (Pergaminho, Medieval, Jornal…), **holográfico** (Vaporwave, Holograma, Discoteca, Wynna) e **resina polida** nos demais. As **cores saem das variáveis do tema** (`--ac`, `--ac2`, `--card`, `--ink`), no modo escuro e no claro. Visual novo: gradiente e bisel nas faces, brilho especular, luz de contorno na cor do tema, texturas (veios, fibras, poros), números gravados/pintados/luminosos, sombra macia, onda de impacto ao pousar e faíscas no 20 natural / 1 natural. Em 🎨 Temas há **Material dos dados** (seguir o tema ou forçar um) e o botão **🎲 Testar**. Para mudar o material de um tema, edite a tabela `POR` em `js/dados3d.js`.
- **🎲 Dados 3D leves, estilo Dice So Nice (v124) (`js/dados3d.js`; ganchos em `js/chat.js`, `js/temas.js`, `css/chat.css`, `index.html`):** toda rolagem (ficha, chat, macros, VTT) agora mostra os dados **quicando e rolando em 3D** por cima da tela, e eles param exatamente na face que o site já sorteou. A mensagem só entra no chat quando os dados param (sem estragar a surpresa). **Sem three.js, sem WebGL e sem texturas:** os poliedros são desenhados num `<canvas>` 2D (~20 KB, nada extra para baixar), o canvas só existe enquanto os dados rolam e o desenho reduz a resolução sozinho se o aparelho engasgar. Aparece até por cima de janelas abertas.
  - **Dados:** d2, d3, d4, d6, d8, d10, d12, d20, **d%** (dois d10: dezenas e unidades) e **dF** (Fate). d20 = 20 brilha dourado, d20 = 1 brilha vermelho. Vantagem/desvantagem e “melhor de N” mostram todos os d20; os **descartados ficam cinza**. Cores seguem o tema (cada linha da rolagem, uma cor). Outros tamanhos (d30, d1000…) e rolagens com **mais de 24 dados** não animam: o chat segue normal.
  - **Ligar/desligar:** 🎨 Temas → **🎲 Dados 3D** (ligados/desligados e “mostrar os dados dos outros / só os meus”) ou o botão **🧊** no cabeçalho do chat. Sem escolha salva, segue o “reduzir movimento” do sistema. Rolagens de outros jogadores da mesa (campanha online) também aparecem, se a opção estiver ligada.
  - **Como se liga:** `chAdd` em `js/chat.js` passou a chamar `D3D.chat()`, que lê o detalhe da rolagem (`2d8[3,5]`, `d20=17 (vantagem: 12, 17)`…), anima e só então insere a mensagem. Se o script não carregar, o chat funciona como antes. Não muda nada no Supabase nem nos dados salvos.
  - **Removido o dado 3D antigo do VTT** (cubos em CSS que mostravam só o total; `js/vtt-extras.js`, `css/vtt-combate.css` e a opção 🎲 do menu do VTT). Os novos dados valem em todo o site, VTT incluído.
- **📱 Scriptorium no celular + importar/exportar (v123):** (1) **Celular:** telas em tela cheia com respeito à área segura (entalhe/barra), botões e campos com área de toque grande (campos a 16 px, sem zoom automático do iOS), estante com rolagem lateral, detalhe do livro em coluna com botões grandes, mochila em 2 colunas, **encadernação e escrivaninha com a prévia fixa no topo** enquanto se rola pelas opções, modo deitado em duas colunas. No **leitor 3D** o livro agora **cabe inteiro na tela estreita** (antes mostrava só um pedaço); **pinça** aproxima, **dois dedos** movem e **dois toques** voltam ao enquadramento. (2) **Importar/exportar:** na estante, botões **⬆ Importar** e **⬇ Exportar tudo**; no detalhe de cada livro, **⬇ Exportar**; na mochila, **⬇ Exportar** (só o que o jogador pode editar). O arquivo é um `.json` ("scriptorium-livros") com o livro inteiro (capa, papel, tinta, páginas, selos e imagens). **Importar sempre cria livros novos** (nunca sobrescreve), aceita vários arquivos de uma vez e ignora o que não for válido. Arquivos: `scriptorium/hl.js`, `scriptorium/hl.css`, `scriptorium/chunks/io-SCRPT123.js` (novo), `book3d-DUN6R123.js`, `chunk-NXG3B123.js`, `chunk-64O3I123.js` (renomeados para furar o cache), `js/scriptorium.js`, `sw.js` (cache `arton-scriptorium-v3`), `index.html`.
- **❤️‍🔥 Ameaças de Coração de Rubi (`js/data/rubi-fichas.js`):** 63 criaturas e NPCs da Jornada Heroica *Coração de Rubi* (versão Jogo do Ano) entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com o livro **Jornada Heroica: Coração de Rubi** no filtro, selo **CR p. nn** (página impressa), seção por aventura (*Aventura 1: Forja de Heróis* … *Aventura 6: Horizonte de Sangue*) e ficha completa. Ids 7001–7063. Papel (Solo/Lacaio/Especial) e selos Bando/Enxame vêm dos ícones das fichas. Inclui as três formas de combate de Eridibus. Kaminari & Raijin são uma ficha só, como no livro. Ficam de fora os desafios com asterisco do Apêndice A (Burocracia arcana, Desmoronamento, Fuga dos papa-dim, Jogo de influências, O código lefeu, Perseguição celeste) e os personagens que usam fichas do Tormenta20. Convertido do texto do PDF: confira detalhes com o livro.
- **✨ Ameaças de Fulgor dos Deuses (`js/data/fulgor-fichas.js`):** 53 criaturas e NPCs da campanha *Fulgor dos Deuses* (Revista Tormenta20, edições 21–33) entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com o livro **Fulgor dos Deuses** no filtro, selo **FD p. nn** (página impressa da edição), seção por aventura (*#21 A Cripta de Keenn* … *#33 Visita à Memória*) e ficha completa. Ids 6001–6053. Papel (Solo/Lacaio/Especial) e selos Bando/Enxame vêm dos ícones das fichas. Convertido do texto dos PDFs: confira detalhes com a revista. Quadros laterais de armas/itens novos não entram. Personagens só descritos em texto, sem ficha (Miriane, Yorgun, Madre Soravelle, Patrulha da Ordem Registrada), não entram.
- **🐲 Ameaças de Duelo de Dragões (`js/data/dd-fichas.js`):** 183 criaturas e NPCs das 20 edições da revista *Duelo de Dragões* (Tormenta20) entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com o livro **Duelo de Dragões** no filtro, selo **DD p. nn** (página impressa da edição), seção por aventura (ex.: *#01 Inverno Inesperado* … *#20 Duelo de Dragões*) e ficha completa. Ids 5001–5183. Papel (Solo/Lacaio/Especial) e selo Bando vêm dos ícones das fichas. Criaturas repetidas em várias edições (Dame Lia, Stridnix, Mari Labareda…) ficam como entradas separadas. Quadros laterais de armas/itens novos não entram. Convertido do texto dos PDFs: confira detalhes com a revista.
- **⚔️ Vários golpes numa mesma linha de ataque (Criador de Ameaças, Passo 4):** botão **＋ Juntar outro ataque nesta linha** (ex.: *mordida + 2 garras*). Cada golpe tem arma, dados, tipo de dano, passos, extras e crítico próprios, e o **dano médio da tabela é repartido entre todos os golpes** da categoria pelo **peso** (1 = divisão igual; 1,5 = golpe 50% mais forte); o bônus fixo de cada golpe completa a conta. A ficha sai no formato do livro (*Corpo a Corpo Mordida +36 (2d8+22 perfuração) e Garra x2 +36 (1d10+17 corte).*), e o VTT rola cada golpe separado. O painel mostra o alvo por golpe, o dano médio real e a soma da linha; aviso de equilíbrio se a soma fugir da tabela. Fichas antigas continuam iguais.
- **⚔️ Ameaças da Guerra Artoniana (`js/data/guerra-fichas.js`):** 114 criaturas e NPCs de *Jornada Heroica: Guerra Artoniana* entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com o livro no filtro, selo **GA p. nnn** (página impressa), seção por aventura e ficha completa. Ids 4201–4314. Papel (Solo/Lacaio/Especial) e selo Bando vêm dos ícones do livro. ND e página seguem a ficha impressa (o índice do Apêndice D erra o ND de Jadão e do Golem de Reconhecimento). Quadros de armas dentro das fichas (ex.: Arco Élfico de Lady Alyssa) não entram.
- **💞 Vínculos no VTT** — veja a seção própria abaixo (precisa rodar `supabase/vinculos.sql` para funcionar online).
- **☁️ Fichas sincronizadas entre aparelhos da mesma conta (`js/sync-contas.js`, `css/sync-contas.css`, `supabase/fichas-conta.sql`):** entre na mesma conta (aba 🏰 Campanhas) no celular e no computador e as fichas da aba **Fichas** (e as pastas) passam a acompanhar umas às outras sozinhas. **Precisa rodar `supabase/fichas-conta.sql` UMA vez no SQL Editor do Supabase** (tabela privada: cada pessoa só vê as próprias linhas). Na lista de fichas aparece a faixa **☁️ Sincronizado agora** com **↻** (sincronizar já) e **⏻** (desligar neste aparelho).
  - **Quando sincroniza:** ~3 s depois de você editar, ao voltar para a aba, ao reconectar e a cada ~25 s. Nova ficha, edição, pasta e exclusão valem nos dois lados.
  - **Primeira vez numa conta:** se este aparelho já tem fichas, pergunta antes de enviá-las (evita misturar fichas de pessoas diferentes num PC compartilhado). Aparelho sem fichas baixa tudo direto.
  - **Conflito (mesma ficha editada nos dois aparelhos antes de sincronizar):** vale a edição **mais recente**; a outra versão vira uma ficha **“(conflito)”** na lista, para nada sumir. Ficha apagada num aparelho e editada no outro **volta** em vez de ser apagada.
  - **Não entram:** fichas de campanha (já vivem na campanha); a ficha aberta no momento e a posição da lista são locais. Exportar/Importar continuam como backup.
  - Se faltar a tabela, a faixa avisa “Falta criar a tabela: rode supabase/fichas-conta.sql”.
- **🧬 Regra: 2ª origem (`js/fichas/render.js`, `auto.js`, `acoes.js`, `data/libertacao-valkaria.js`):** em ⚙️ Ajustes da ficha, marque **Permitir uma 2ª origem (recebe o benefício dela também)**. Aparece o campo **2ª origem** ao lado de Origem (mesma lista de sugestões) e, abaixo, o quadro **2ª origem: …** com benefício, itens e quadro lateral, igual à origem principal. A origem **Criação dos Deuses** também funciona como 2ª origem (poder Escolhido dos Deuses automático e escolhas de energia/quem escolheu). Aparece na impressão e na busca de fichas. Desmarcar a regra esconde o campo e remove só o que foi concedido automaticamente; o nome digitado fica guardado em `origem2`. Dados: `f.origem2` e `f.aj.origem2`.
- **📱 VTT no celular — sobreposições, paisagem e pinça (`css/vtt-mobile.css`, `js/vtt-mobile.js`):** o **painel lateral** ficava por baixo da barra do topo e da barra direita (campos cortados) — agora fica ao lado da barra direita, abaixo do topo; a **barra do token** (Condições/Efeitos…) não cobre mais a **bandeja de fichas** nem o botão do chat; **mini-ficha** e **Escudo do Mestre** abrem acima das barras flutuantes; com o **celular deitado** a bandeja vira uma linha baixa e o painel respeita a altura; campos com 16 px (o navegador não dá mais zoom na página ao tocar num campo); a página de trás não “puxa”/recarrega ao arrastar o mapa. Novo: **zoom e arraste do mapa com dois dedos** (pinça); o segundo dedo cancela qualquer arraste em andamento (o token volta ao lugar). Só front-end: nada muda no Supabase nem nos dados salvos.
- **📱 Layout da ficha no celular (`css/fichas.css`, `css/responsivo.css`):** os botões à direita do título de cada cartão (`.acc`, flutuantes) saíam do cabeçalho e o conteúdo logo abaixo era espremido ao lado deles. Por isso os **atributos** ficavam numa coluna estreita, **PV/PM/Defesa** ocupavam só um pedaço da tela, os **Ataques** quebravam uma palavra por linha (com os botões por cima do texto) e, em Poderes, os botões cobriam o título seguinte. Agora o título contém o que flutua (`display:flow-root`) e tudo ocupa a largura toda (atributos em 4 colunas). Também: na **Divindade** os botões ✕ e ＋ não cobrem mais o campo, e o indicador **“N na mesa”** passa, no celular, para o canto de baixo (menor, lista abre para cima) em vez de cobrir abas e botões; quem já o arrastou mantém a posição.
- **📲 App para Android (PWA) que se atualiza sozinho (`manifest.json`, `sw.js`, `img/icone-192.png`, `img/icone-maskable-512.png`; ganchos em `index.html`):** com o site publicado em https (GitHub Pages), abra o endereço no **Chrome do Android** → menu ⋮ → **Instalar app** (ou *Adicionar à tela inicial*). Ele abre em tela cheia, com ícone próprio. O service worker usa **rede primeiro**: com internet, sempre busca a versão mais nova (revalida com o servidor), então o que você sobe no GitHub aparece no app na próxima vez que ele abrir (feche e abra de novo; o Pages leva ~1 min para publicar). Sem internet, abre a última cópia guardada. Só arquivos do próprio site passam pelo cache; Supabase, YouTube, Spotify e o Worker do Cloudflare vão direto. **Não precisa mexer em `sw.js` a cada versão.** Os dados (localStorage) são do endereço do site: quem usava abrindo `index.html` do aparelho precisa **Exportar/Importar** uma vez.
- **💥 Dano e cura em tokens de aliados (`js/vtt.js`, `js/vtt-menu.js`, `supabase/vtt-aliados.sql`):** em campanha online, qualquer jogador agora aplica dano/cura (💀/💚 do chat, botões 💥/💚 do chat de ataque e da barra) nos tokens de **outros jogadores (aliados)**. Em **ameaças e tokens criados pelo mestre** (sem dono) só se o mestre marcar **💥 Jogadores podem aplicar dano/cura neste token** na ficha do token (só aparece para o mestre, em tokens sem dono). O mestre continua podendo tudo. Só PV e PV temporário podem ser mexidos assim; o dono recebe o novo PV também na ficha dele. **Precisa rodar `supabase/vtt-aliados.sql` UMA vez no SQL Editor do Supabase** (cria a função `vtt_aplica_pv`, que o servidor usa para aceitar a mudança, porque a política antiga só deixava mestre e dono alterarem o token). Sem rodar o SQL, o jogador vê o aviso de erro do VTT ao tentar em token que não é dele. Mesa local não muda nada.
- **✨ Token selecionado e vez da iniciativa bem mais visíveis (`js/vtt.js`, `js/vtt-combate.js`):** o token **selecionado** ganha miolo dourado translúcido, anel preto grosso e anel dourado com brilho. O token da **vez na iniciativa** ganha anel **verde** grosso com brilho e uma faixa **▼ VEZ** acima do nome (cores diferentes, então dá para ver os dois ao mesmo tempo). A seleção múltipla (Shift) também ficou mais grossa e brilhante.
- **🧭 Barra do token/seleção não murcha mais + 💀/💚 em vários tokens (`css/vtt-barras.css`, `css/vtt-menu.css`, `js/vtt-menu.js`, `js/vtt-barras.js`):**
  - **Barra do token (💥 Dano · ✚ Cura · 🩹 Condição · ⏳ Efeitos…):** em janelas estreitas ou com as barras laterais largas, ela virava uma coluna fina com os textos cortados. Agora o espaço livre nunca fica menor que ~300 px (`--vt-xl`/`--vt-xr`), no celular ela ocupa a largura da tela e quebra em linhas, e os botões não quebram o texto. A bandeja de fichas usa a mesma conta.
  - **💀 / 💚 do chat** ficam um pouco mais abaixo na linha do resultado.
  - **Vários tokens:** marque com **Shift + clique** (ou Shift + laço) e use 💀/💚: o dano ou a cura vale para **todos os tokens marcados**. O quadro de dano mostra quem será atingido; a RD é descontada **de cada token** pelo seu próprio valor; tokens que não são seus são pulados (aviso). Sai **um só aviso no chat** com uma linha por token. Sem seleção múltipla, continua valendo o token selecionado.
  - Corrigido um erro de console ao clicar em 💀/💚 (a barra lateral tratava o clique como se fosse dela).
- **🔞 Prazeres Secretos continua ligado ao reabrir (`js/cofre.js`, `prazeres/cofre.js`):** a senha do cofre agora fica guardada neste aparelho (localStorage `arton_cf_s`, antes só na sessão), então o módulo reabre sozinho. Ela é esquecida ao **desligar** “Usar Prazeres Secretos”, ao tocar em **🔒 Esconder de novo** ou se a senha deixar de servir.
- **💀 / 💚 em cada rolagem do chat (`js/vtt-menu.js`, `js/chat.js`, `css/vtt-menu.css`):** todo resultado numérico positivo do chat (e cada linha, se a rolagem tem várias) ganha, no canto, **💀 dano** e **💚 cura** que aplicam o valor no **token selecionado** do VTT (só mestre ou dono do token). 💚 cura na hora. 💀 abre um quadro com o valor editável, **tipo de dano** (Corte, Perfuração, Impacto, Fogo, Frio, Eletricidade, Ácido, Luz, Trevas, Essência, Psíquico, Mágico ou sem tipo), **Descontar RD do alvo** (geral + a do tipo, igual aos botões de ataque) e **½ Metade** (metade primeiro, depois a RD). O tipo e a opção de RD ficam lembrados. O aplicado vai para o chat: “💥 Orc sofreu dano (fogo, metade, RD 2)”. PV temporário é gasto primeiro.
- **📢 Mostrar imagem aos jogadores + imagem da ficha no token (`js/vtt-extras.js`, `js/vtt-menu.js`, `js/vtt.js`, `css/vtt-combate.css`):** em 🧰 Mesa → 📢 há agora **📁 Imagem do aparelho** (galeria/câmera do celular ou arquivo do PC): a imagem é reduzida (JPEG, até 1280 px) e enviada aos jogadores em partes pelo broadcast (evento `hndc`), sem gravar nada. **Segurar o botão do mouse (~0,6 s) num token** abre a imagem da ficha (inteira; se a ficha não é sua, a miniatura do token); o mestre tem **📢 Mostrar a todos**. No toque, o toque longo continua abrindo o menu do token, que ganhou **🖼️ Imagem da ficha**. Token com nome oculto não mostra imagem aos jogadores.
- **🔞 Prazeres Secretos v1.2.0 (`prazeres/cofre.js`):** cofre regravado com o PDF novo: classe variante **Ménade** (druida), complicações **Megalomaníaco** e **Tigre de Papel** (entram na lista de Complicação), regras de **Impregnação** e **Efeitos Raciais**, páginas conforme o PDF novo. Mesma senha. **Cargas de Cio automáticas:** a ficha com a classe Ménade ganha o contador (máx. = Sabedoria) sozinha.
- **⏳ Envelhecimento do Jogo do Ano (`js/regras.js`):** nova regra opcional em ⚖️ Regras → Personagem, **Envelhecimento (Jogo do Ano)**, para quem não quer usar as *Idades Variadas* do site. **Maduro (45 anos):** For/Des/Con −1, Int/Sab/Car +1. **Velho (70 anos):** os mesmos de novo, cumulativos (total For/Des/Con −3, Int/Sab/Car +2). **Longevidade máxima:** 70 + 2d20 anos (botão 🎲 na ficha). Os modificadores entram sozinhos nos atributos. As idades usam o mesmo multiplicador de raça das Idades Variadas (anão ×2, elfo ×5…); ajuste à mão se preferir. Ligar uma das duas regras desliga a outra.
- **🧊 Blocos parados ao passar o mouse (`css/base.css`, `css/temas-deuses-2.css`):** os cartões (`.card`/`.item`) não sobem, giram, inclinam, tremem nem flutuam mais no hover, em nenhum tema. Isso também resolve o texto desfocado (transformação sobre `backdrop-filter`). Fica só o destaque de cor/brilho, sem transição.
- **🕯️ Temas dos deuses ficavam parados (`js/deuses-fx.js`, `js/temas.js`, `index.html`, `css/base.css`):** se o aparelho estivesse com “reduzir movimento” / “remover animações” ligado, o motor congelava mesmo com **Animações: Ligadas**. Agora quem manda é o botão de 🎨 Temas: sem escolha salva, o padrão segue o sistema; ao tocar em **✨ Ligadas** (escolha explícita) tudo anima, inclusive o brilho do título. Um aviso em 🎨 Temas explica quando o sistema está pedindo menos movimento. Um erro dentro do efeito de um deus também não derruba mais o laço de animação (vai para o console como `[deuses-fx]`).
- **🧬 Poderes de raça que só entram por escolha (`js/data/escolhas-raca.js`, `js/fichas/auto.js`, `js/fichas/escolhas.js`):** ao definir a Raça, a ficha recebia **todos** os poderes de listas do tipo “escolha dois…”. Agora só entra sozinho o que é fixo; o resto aparece no aviso ✨ **Escolher**:
  - **Golem:** o **Mashin deixou de ser raça e virou o _Chassi Mashin_** (Ameaças de Arton p. 160). Entrou também o **Chassi Dourado** dos inevitáveis (Deuses de Arton p. 279: Car +2, For +1, marcar culpado, +1d6 de luz). As 10 maravilhas mecânicas viram o passo **Maravilha Mecânica** (só aparece com o Chassi Mashin; 1 no 1º nível e mais uma em cada patamar; Arma Elemental pede Fonte Elemental, Canhão Energético pede Arma Acoplada, Reservatório Alquímico pede Fonte Alquímica). Os chassis de Palha e de Topiaria (Baú Secreto dos Monstros) também pararam de entrar todos juntos: são opções do passo **Chassi**.
  - **Kobolds:** Talentos do Bando (2). **Kallyanach:** Bênção de Kallyadranoch (2). **Duende:** Natureza (1) e Presentes (3); as Limitações continuam obrigatórias. **Eirin (Mitos):** Bênção de Lin-Wu (2).
  - Poderes com “Pré-requisito:” no texto nunca entram sozinhos, e os poderes raciais opcionais do **Prazeres de Arton** (pp. 42–44: Cabelos Vivos, Irresistível, Caudas Espirituais, Cama de Seda etc.) agora são opcionais, como os do Mitos: adicione pelo 📚 Compêndio.
  - **Fichas antigas:** a ficha com a raça “Mashin” vira **Golem + Chassi Mashin** (as maravilhas que ela já tinha continuam). Auto-poderes antigos de Kobolds/Duende/Kallyanach saem quando você clicar em **⟳ Sincronizar** (ou mudar raça/nível); aí o aviso ✨ pede as escolhas.
- **🔞 Prazeres de Arton — Intersexo (`js/prazeres-tabelas.js`):** o sorteio de medidas (ficha e avulso) ganhou o sexo **Intersexo (ambos os sexos)**: sorteia e mostra **pênis e vagina**, cada um editável à mão; “✍️ Definir à mão” também respeita. (O poder racial *Difalia* continua à parte, no Compêndio.)
- **🕯️ Deuses de Arton, camada viva (`js/deuses-fx.js`, `deuses-simbolos.js`, `deuses-efeitos-a.js`, `deuses-efeitos-b.js`, `css/temas-deuses-2.css`):** cada um dos 20 temas ganhou o **símbolo sagrado do livro em traço de luz** (olho da Tormenta, árvore, martelo e espada, sol, máscara e adaga, escamas de cinco cores, espada sobre balança, lua, dragão celestial, pena sobre coração, garra, dado 3D, concha, naja, pergaminho e pena, pentagrama, punho, fênix, seis faixas, anel rúnico), partículas e luzes próprias e **reação ao cursor e ao clique**: Khalmyr pesa o cursor na balança, Aharadak tem um olho que te segue, Sszzaas tem uma serpente que persegue o mouse, Arsenal trava a mira, Tenebra liga estrelas em constelações, Nimb rola um dado, Megalokk arranha, Thyatis renasce em espiral, Valkaria lança estrelas, Wynna orbita as seis cores, etc. Cartões de vidro (o símbolo aparece por trás), títulos com brilho e hover diferente por deus.
  - Em 🎨 Temas, com um deus ativo, aparece **Efeitos do cursor e do clique** (liga/desliga a camada por cima da página). **Animações do fundo: desligadas** deixa só o símbolo parado. O motor pausa com a aba escondida e com o VTT aberto, e reduz sozinho a quantidade de partículas se o aparelho engasgar. Com “reduzir movimento” do sistema, nada se mexe.
  - Sem JS, o visual antigo de `css/temas-deuses.css` continua valendo. Para ajustar um deus, edite o objeto dele em `js/deuses-efeitos-a.js` ou `-b.js`.
- **🕯️ 20 temas dos Deuses de Arton (`css/temas-deuses.css`, lista em `js/temas.js`):** Aharadak, Allihanna, Arsenal, Azgher, Hyninn, Kallyadranoch, Khalmyr, Lena, Lin-Wu, Marah, Megalokk, Nimb, Oceano, Sszzaas, Tanna-Toh, Tenebra, Thwor, Thyatis, Valkaria e Wynna. Cores, símbolos e áreas de influência vêm do livro *Deuses de Arton*; cada tema tem modo claro e escuro, fonte, fundo animado e formato de cartão próprios (ids `deus-…`). Em 🎨 Temas eles ficam numa seção própria no topo, **🕯️ Deuses de Arton**, antes dos outros temas. O tema antigo **Tenebra** (grafite e vermelho-sangue) foi renomeado para **Carmesim** (id `carmesim`) para não confundir com a deusa; quem tinha o tema salvo é migrado automaticamente (`SKIN_ANTIGO` em `js/temas.js` e script do `index.html`).
- **🛡️ Tokens do pacote "T20 – Tokens" ligados às ameaças + token personalizado (`js/vtt-tokens.js`, `css/vtt-tokens.css`, `js/data/tokens-ameacas.js`, `img/tokens/*.webp`; ganchos em `js/vtt.js`, `vtt-ameaca.js`, `vtt-extras.js` e `index.html`):**
  - **Ameaças:** 378 artes (WebP 256 px) ligadas a 334 das 816 ameaças (`TKA.am[id]`). O token de ameaça nasce com a arte, desenhada inteira (sem o círculo padrão); tokens de ameaça já no mapa também passam a usá-la. Ameaças com várias artes alternam pelo número do nome (Orc 1, Orc 2…) ou, sem número, de forma fixa pelo id. Foto própria (`t.img`) ou arte tirada (`imgT:''`) desligam a automática. Ameaças sem arte no pacote seguem com o círculo padrão.
  - **📚 Biblioteca de tokens:** todas as artes do pacote, com busca, filtro de tamanho e sugestões da ameaça. Também em 🧰 Mesa e na mini ficha da ameaça (📚 Token).
  - **Token personalizado:** no painel do token e na aba 🎭 Token — 📚 Biblioteca, 📁 Imagem (PNG com transparência fica como está; sem transparência é recortada em círculo), 🔗 Link, 🗑 Tirar, ↺ Arte do pacote.
  - **Permissão do mestre:** caixa "Jogadores podem usar token personalizado" (painel) ou 🧰 Mesa → 🛡️ (`mesa.tokPers`, padrão bloqueado). Bloqueado, o token do jogador mostra só a imagem do personagem; o que o mestre aplica (`tpg`) continua aparecendo. Em mesa pessoal tudo é liberado. Bloqueio visual (como ocultar PV/PM). Nada muda no Supabase: `imgT`/`imgTc`/`tpg` viajam nos dados do token. A pasta `img/tokens/` precisa subir junto com o site.
- **🎨 Mais 10 temas (`css/temas-epocas-2.css`):** Era Jurássica, Dinastia de Jade, Mil e Uma Noites, Velho Oeste, Prancheta do Inventor, Discoteca, Portátil 8-bit, Grafite Urbano, Colônia Marte, Singularidade.
- **🎨 15 temas novos, das cavernas ao futuro (`css/temas-epocas.css`, lista em `js/temas.js`):** Caverna Primordial, Suméria, Atlântida Submersa, Calendário Maia, Vitral Gótico, Alquimia, Mar dos Corsários, Circo das Maravilhas, Art Déco, Bauhaus, Gibi, Era Atômica, Aero 2000, Holograma, Solarpunk. Cada um tem modo claro e escuro, formato de cartão e animação próprios.
- **🗺️ Plano de evolução (`js/fichas/plano.js`, `css/plano.css`; ganchos em `base.js`, `render.js` e `index.html`):** nova aba **🗺️ Plano** na ficha. Em **＋ Planejar** escolha o nível e o que entra nele: **💠 poder** e **✨ magia** (do catálogo ou personalizados), **📈 atributo** (+N no valor base), **🎓 perícia treinada**, **🧪 efeito permanente** (vai para a aba Efeitos) ou **📝 lembrete**. Ao subir de nível (botão **+** da classe, troca de classe), tudo o que ficou ao alcance é **adicionado sozinho** e marcado ✅.
  - **Nível do personagem ou de uma classe** (multiclasse): campo “Contado em”. Dá para trocar o nível de cada entrada na própria lista, **▶ aplicar agora**, **↩ desfazer** e ✕ apagar do plano.
  - **Diminuir o nível desfaz** o que o plano colocou (opção ligada por padrão, desligável na aba). Poder/magia que já estava na ficha só é marcado e nunca é removido. Planejar para um nível já alcançado aplica na hora.
  - Dados em `f.plano` / `f.plRev` (vão no Exportar/Importar). Não muda o Supabase. Não atua na mini-ficha do VTT (lá o nível só é editado pela ficha).
- **🛠️ Criador de Ameaças — Regras Avançadas de Ameaças, cap. 2 de *Ameaças de Arton* (`js/ameacas-criador.js`, `css/ameacas-criador.css`; ganchos em `ameacas-aba.js`, `vtt-ameaca.js` e `index.html`):** na aba **🐉 Ameaças**, botões **🛠️ Criar ameaça**, **👥 Bando** e **📁 Minhas**, e **🔧 Modificar** em cada ficha.
  - **Nova ameaça passo a passo (Passos 0–7 do livro):** conceito/função → tipo, tamanho, papel e deslocamento (Tabela 2-2) → ND (compara com ameaças de mesmo ND e papel) → estatísticas de combate da **Tabela 2-3** (Solo/Lacaio/Especial, ajuste de ±2 ND por estatística ou valor manual, resistência forte/média/fraca, PM opcional = 3 por ND) → ataques (Principal divide o dano médio; Importante conta como habilidade; Complementar usa 2 ND abaixo; armas naturais da Tabela 2-1, ajuste de dado por tamanho, dados extras; o bônus de dano é calculado sozinho) → habilidades (modelos, sentidos/defesas, **biblioteca com as habilidades das 800+ ameaças publicadas**, {CD}/{ATQ}/{DANO} preenchidos pela ficha) → atributos (Tabela 2-4) e perícias (½ ND + atributo + treino) → equipamento e tesouro (CD para extrair = 15 + ND).
  - **Avisos de equilíbrio ao vivo:** nº de habilidades por patamar, mais de 3 ataques, dados acima do dano médio, ajustes de ND sem compensação, PM, deslocamento extremo, S/S+ sem *Maior que a Morte*, equipamento × Defesa.
  - **Modificar criatura (“Como Modificar Criaturas”)** mantém as diferenças em relação à tabela ao mudar ND/papel e reajusta ataque, dano, CD, “teste +N”, perícias e CD de extração. **Criar bando (“Como Criar Bandos”)**: ND sugerido (+3 para ~10, +7 para ~100), tamanho +1/+3, dano ×2/×4/×6 por patamar, PV da tabela, [Bando], Furtividade pelo tamanho. Ambos abrem a ficha no **editor de texto** para revisar antes de salvar. Conferido contra os exemplos do livro (Dejeto Vivo e Cardume de Aquin’ne).
  - **Salvamento:** ficam neste navegador (`arton_ameacas_custom`), entram na aba (livro **Minhas Ameaças**, selo **MEU**) e no **VTT** (🐉 Ameaça: ficha, ataques, tesouro). Editar, duplicar, excluir, **exportar/importar JSON** (em 📁 Minhas). Rascunho automático do passo a passo. Nada muda no Supabase; token de ameaça própria só é reconhecido no aparelho que a tem (importe o JSON em outros).
  - Valores de armas e passos de dado acima de 1d12 são referência: confira o *Tormenta20* p. 143. O texto de *Maior que a Morte* e das habilidades do Capítulo 1 não está no trecho fornecido: complete à mão.
- **🟢 Spotify na Jukebox (`js/jukebox.js`, `css/jukebox.css`):** em **＋ Música** (ou **📥 Em massa**) cole o link de uma **faixa, álbum, playlist, podcast (show/episódio) ou artista** do Spotify (`https://open.spotify.com/…` ou `spotify:track:…`). O nome é preenchido sozinho. Toca pelo **player oficial do Spotify (embed)**, no mesmo painel do YouTube: dá para usar **＋🎵** (tocar junto), playlists da Jukebox, 🔂 repetir, e o mestre continua **transmitindo play/pause/posição** para a mesa (faixa e episódio ficam sincronizados; álbum/playlist do Spotify sincronizam só play/pause, pois a lista avança sozinha).
  - **Cada pessoa ouve pela própria conta:** com o **Spotify logado neste navegador** a faixa toca inteira; sem login (ou navegador que bloqueia cookies de terceiros, como o Safari) o Spotify só libera a **prévia de 30 s**. O áudio NÃO passa pelo mestre.
  - **Sem volume:** o embed do Spotify não deixa o site mexer no volume — use o volume do aparelho/Spotify. Volume zerado ou o botão 🔇 da Jukebox **pausam** a faixa do Spotify.
  - Se o som não começar sozinho (regra de autoplay dos navegadores), toque no aviso “🔊 Toque aqui para liberar o som” ou no play dentro do próprio player do Spotify. Spotify só vale em **Música** (ambiência e efeitos continuam exigindo áudio direto).
  - Nada muda no Supabase.
- **🧭 Barra do topo do VTT não cobre mais o título/cena (`js/vtt-barras.js`, `css/vtt-barras.css`):** a barra de ferramentas (+ Token, Ameaça, Iniciativa, Alcance, Jukebox…) era centrada na tela com largura máxima fixa e passava por cima do nome da mesa e do seletor de cena. Agora o JS mede a pílula da esquerda (`--vt-tlr`) e a barra se centraliza só no espaço que sobra; se faltar espaço, ela rola na horizontal. Em telas médias o título e os seletores também encolhem um pouco.
- **☁️ Vectora corrigido (`css/vectora.css`, `js/vectora.js`):** o CSS da janela usava nomes genéricos (`.vxrow`, `.vxh`, `.vxl`, `.vxbt`…) que outros módulos do VTT também usam, e as regras vazavam para fora dela (paletas de Luz/Névoa com campos esticados e margens extras, ameaças). Agora **todas as regras ficam dentro de `#vtvec`**. Também: o número dos encontros ganhou o selo que já estava previsto no CSS, a janela não passa da borda de baixo do mapa (altura máxima) e tem largura mínima.
- **🌑 Intensidade da escuridão (`js/vtt-visao.js`):** na ferramenta 🌫️ Névoa, com “Cena escura” ligada, o controle **Intensidade da escuridão** (0–100 %, padrão 50 %) define o quão escura fica a cena, por cena e para todos os jogadores. 0 % = sem escurecer; 100 % = breu total fora das luzes.
- **💡 Luz e visão redondas no VTT (`js/vtt-visao.js`):** a luz (e a visão no escuro) agora é um **círculo** com borda suave, em vez de um quadrado (o recorte de paredes usava uma caixa de lado 2×alcance e os cantos ficavam acesos). Paredes e portas continuam bloqueando a luz normalmente.
- **🎖️ Distinções de *Heróis de Arton* e *Deuses de Arton* (cap. 2 — `js/data/distincoes.js`, `js/fichas/distincoes.js`, `css/distincoes.css`; ganchos em `base.js` e `render.js`):** 59 distinções (306 poderes) com admissão, marca da distinção e quadros (a marca entra sozinha na aba Poderes ao escolher a distinção, e a aba 🎖️ Distinção reúne admissão, marca, poderes e quadros em lista compacta, com filtro Todos/Na ficha/Disponíveis; na aba 💠 Poderes os grupos são recolhíveis): 36 de *Heróis de Arton* (pp. 104–212) e 23 de *Deuses de Arton* (pp. 70–141, campo `liv` nos dados): Bufão de Hyninn, Cavaleiro da Luz, Cavaleiro de Khalmyr, Colecionador Monstruoso, Dançarina de Marah, Detetive de Tanna-Toh, Exegeta do Akzath, Forjador Litúrgico, Guardião da Realidade, Herói Henshin, Improvisador de Lena, Inquisidor de Wynna, Mestre de Armearia, Numeromante, Pacificador, Pregador, Sombra de Tenebra, Sortudo de Nimb, Sumo-Sacerdote, Taumaturgista, Teurgista Hermético, Tibarita e Tirano do Terceiro.
- **🔎 Filtros dependentes (mercado, compêndio e catálogo da ficha):** cada filtro só lista valores que ainda dão resultado com os outros já escolhidos. Em poderes, o 2º filtro vira “Todas as raças”, “Todas as classes e variantes”, “Todas as origens” ou “Todas as divindades” conforme o tipo; no mercado, livro, categoria e grupos se ajustam entre si; em classes, “Variante de…” só aparece nas variantes; valores que deixam de existir são limpos sozinhos (`cpFacetas`/`cpPoda` em `js/compendio.js`, `mfFacetas` em `js/mercado.js`, `subPh` em `js/fichas/base.js`).
  - **Escolha** no cabeçalho da ficha, campo **Distinção** (＋ para mais de uma). Fica em `f.dist`.
  - **Aba 📖 Biografia:** cartão por distinção com Admissão (marque “Admissão cumprida”), Marca, Poderes (pré-requisitos, contador “poderes da distinção”) e quadros. **＋ Adicionar à ficha** põe o poder (ou a marca) em Poderes, grupo *Poderes de distinção*; o botão vira ✕ para remover. Aviso se o nível total for menor que 5.
  - Texto extraído do PDF e conferido por amostragem; confira detalhes nas páginas do livro.
- **🧭 Barras laterais do VTT: expandir / compactar / minimizar, ícones agrupados e “área segura” (`js/vtt-barras.js`, `css/vtt-barras.css`; pequenos ganchos em `vtt.js`, `vtt-escudo.js`, `vectora.js`, `vtt-visao.js`, `vtt-combate.js`):** cada barra flutuante (esquerda e direita) tem **«/» = expandir (ícones + nomes, grupos que abrem/fecham) ou compactar (só ícones)** e **– = minimizar** (vira só uma alça; clique de novo para voltar). O estado fica salvo no aparelho (`VT.ui.rl` / `VT.ui.rr`). Na barra compacta cada grupo é UM botão (mostra o ícone da ferramenta ativa) que abre um menuzinho: **Medir** (régua, círculo, cone, linha, quadrado), **Marcar** (ping, ponteiro), **Mapa** (mapas, paredes, luzes, névoa, terreno), **Anotar** (desenhar, notas, objetos), **Mesa** (combate, mesa), e à esquerda **Biblioteca** (cenas, mapas, fichas) e **Referência** (escudo, Vectora). Mover e zoom ficam sempre à vista. Os botões continuam sendo os mesmos elementos (atalhos e módulos intactos); botão novo injetado por outro módulo cai em “Outros”. Para agrupar de outro jeito, edite `RAIL` no topo do arquivo.
  - **Nada tampa nada:** o JS mede barras, faixas (Iniciativa/Cenas/Mapas), painel lateral e bandeja e publica `--vt-l/--vt-bl/--vt-r/--vt-rp/--vt-t/--vt-b` em `#vtt`; o CSS usa isso para posicionar faixas (ficam entre as barras e antes do painel), painel (altura toda, ao lado da barra direita), mini-ficha (abre abaixo das faixas; agora fica **acima** delas e não é mais cortada), bandeja e barra do token (a barra do token sobe acima da bandeja), janelas de Escudo/Vectora/paredes (nascem abaixo das faixas) e o botão 💬 Mesa. Botões marcados `hidden` (só mestre) agora realmente somem das barras, e o balãozinho vazio do canto some.
- **📍 Ponteiro e Ping no VTT (`js/vtt-ping.js`, `css/vtt-ping.css`, `ping/`; ganchos em `vtt.js` e `vtt-menu.js`):** adaptação do módulo Foundry “Pointer and Pings”. Segure **X** para mostrar o cursor aos outros, **Z** dá um ping no cursor (ou ferramenta **📍 Ping** / botão direito → *Ping aqui*). O mestre usa **Shift+Z** (ou botão direito → *Levar a vista dos jogadores até aqui*) para mover a vista de todos. Botão **👆** configura estilo, cor, tamanho, duração e teclas. Detalhes em `ping/LEIAME.md`. Nada muda no Supabase.
- **💥 Poderes que causam dano — automação com opções (`js/fichas/poder-dano.js`, `css/poder-dano.css`, ganchos em `render.js`, `acoes.js`, `rolmod.js` e `vtt.js`):**
  - **Botão 💥 Usar** nos poderes com dano (aba 💠 Poderes e mini-ficha do VTT). Ele substitui o “Usar” simples: abre uma janela, gasta o custo (PM + contadores, temporários primeiro, tudo ou nada) e rola o dano no chat da mesa.
  - **Raio Arcano pronto:** 1d8 de essência, **+1d8 por círculo acima do 1º** (círculo máximo vem do nível e pode ser editado, útil em multiclasse), CD da ficha e “Reflexos reduz à metade” (a rolagem mostra também o valor de quem passou no teste).
  - **Opções automáticas:** se a ficha tem o poder, ele vira uma opção na janela — **Raio Poderoso** (dados d12), **Raio Elemental** (+1 PM, escolhe ácido/eletricidade/fogo/frio/trevas e mostra a condição do tipo), **Raio Psíquico** (+1 PM, psíquico, soma os poderes da Tormenta), **Raio Dividido** (alvos = atributo-chave), **Lâmina Arcana** (nota de ataque corpo a corpo) e **Supremacia Elemental** (sem PM no tipo da linhagem; com **Herança Superior**, +1 dado). Raio Elemental e Raio Psíquico não ligam juntos.
  - **Outros poderes:** o dano é lido da descrição (Sopro do Mar, Carícia Sombria, Armadilhas, Cuspir Enxame, Palavras Afiadas, Acorde Místico, Domar Criatura, Pira Santa…). Bônus de ataque (“+1d6 no dano”), passivos e invocações ficam de fora. Confira o valor: o aviso “dano lido da descrição” aparece na janela.
  - **Personalizar qualquer poder:** em **✎ Editar → 💥 Configurar dano automático** (ou **⚙️ Configurar dano** na própria janela): dano base (aceita `@for…@car`, `@nivel`, `@meio`, `@chave`, `@tormenta`), tipo, escala (por círculo, por ½ nível ou por nível), resistência e **opções próprias** (PM extra, dado/bônus extra, +dados base, troca de faces, troca de tipo, grupo exclusivo, nota e “já vem ligada”). **↺ Voltar ao automático** apaga a configuração.
  - **Na janela:** ajuste de PM, tipo de dano, bônus/penalidade no dano e na CD, nº de alvos (rolar separado ou não), 🎯 valor máximo, ➕ macros da ficha e observação. A janela usa o botão **🪟 Janela de modificadores**: desligado, 💥 Usar gasta o custo e rola o dano base direto.
  - Dados em `p.dn` de cada poder (vão no Exportar/Importar e na sincronização). Presets em `PD_PRE` e opções de outros poderes em `PD_MODS` no topo do arquivo — dá para acrescentar outros poderes ali.
  - **Ainda não faz:** poderes que somam dano a um ataque (Investida Destruidora, Golpe Divino, Ataque Furtivo…) continuam no ataque da ficha; poderes em que o dano depende de quantos PM você gasta (Pira Santa, Canalizar Energia) usam a opção “+ dado/bônus extra” ou o ajuste manual.
- **🐉 Ameaças do Jogo do Ano, cap. 7 (`js/data/jda-fichas.js`):** 80 criaturas entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com o livro **Jogo do Ano** no filtro, selo **JA p. nnn** (páginas impressas 286–316) e ficha completa. Ids 3001–3080.
  - **Grupos (filtro de capítulo):** Masmorras, Ermos, Puristas, Reino dos Mortos, Duyshidakk, Sszzaazitas, Trolls Nobres, Dragões e Tormenta — os mesmos da Tabela 7-1, incluindo a série de dragões (filhote ao Dragão-Rei) e o Tirano do Terceiro.
  - **Papel de combate (Solo/Lacaio/Especial)** lido do ícone de cada ficha do livro; PV, Defesa, testes, ataques, habilidades, magias e tesouro copiados como impressos (conferidos contra o texto do PDF).
  - **Quadros do capítulo:** *Ódio Puro* (p. 295) vira habilidade nos 6 puristas com alma (Recruta, Soldado, Sargento-mor, Capelão de Guerra, Capitão-Baluarte e Cavaleiro do Leopardo Sangrento) e *Trolls Variantes* (p. 309) fica na ficha do Troll.
  - Várias já existiam em *Ameaças de Arton* ou no *Bestiário*; entram como entradas separadas, identificadas por livro e página.
  - **Ainda não incluído:** perigos (armadilhas, doenças, perigos complexos e fichas de NPC por ND, pp. 317–323).
- **🐉 Ameaças da Dragão Brasil 228–233 (`js/data/db-fichas.js`):** 50 criaturas e NPCs entram na aba **🐉 Ameaças** e no **VTT** (🐉 Ameaça), com filtro de livro por edição (**Dragão Brasil 228…233**), selo **DB nnn p. xx** com a página impressa e ficha completa. Ids 2001–2050.
  - **228:** Slark, Enxame Cáustico, Ankthyr · **229:** Defensor Rochoso Desperto, Revoada de Serpes, Presa do Grande Basilisco, Basilisco Ancestral · **230:** soldados, Mestre do Pesadelo e Nócnam Mur (com os quadros *Natureza do Pesadelo* e *Sonhos Roubados*), Sacerdote Caído, Três Goblins em um Gorlogg, Arzak, Gaardak · **231:** Arraia-Seca, Anshira, Caçador de Condenados, Constritora Arenosa, Ressecados, Bianco, Rojo, Mantícora Zumbi, Morrise · **232:** 10 licantropos (Predador Urbano … Texugo Servo da Noite), Mamãe Glop, Estirge, Perdigueiro Troll, Ginete de Troll Purista, Xamã Finntroll · **233:** Glop de Óleo, Braço Mecânico, Axel, Kharad Mecanizado.
  - Algumas já existiam como reimpressão (Pesadelos, Ankthyr, Estirge, Perdigueiro Troll…) ou em versão diferente (Slark, Mamãe Glop, Defensor Rochoso Desperto); ficam como entradas separadas, identificadas pela edição e página. Valores copiados como impressos (ex.: PV do Selako Terror dos Mares).
- **🙈 Ocultar Defesa do token:** nova opção **Defesa** em “Só para o mestre — esconder dos jogadores”. Esconde o selo de Defesa no mapa, o campo no painel, a linha no 🔍 Analisar e o número nas mensagens de ⚔️ Atacar (continua mostrando ACERTOU/ERROU). Mestre e dono do token seguem vendo no mapa e no painel.
- **🐉 Painel lateral das ameaças mais enxuto:** com um token-ameaça selecionado, o mestre vê só o botão **📜 Mini ficha** e os ajustes do token (nome, iniciativa, tamanho, cor, ficha vinculada, virar, ocultar, duplicar, remover). PV/PM/Defesa/deslocamento, dano/cura, foto, testes, ataques, tesouro e a ficha do livro ficam na mini ficha (que ganhou o campo **PM temp.**).
- **☁️ Vectora agora fica no VTT:** a aba ☁️ Vectora saiu do menu. Na mesa tática, o botão **☁️** da barra da esquerda abre uma janela (arrastar, redimensionar, minimizar) com regras de exploração, setores e lojas, Conselho e Milícia, incursões, encontros e NPCs em blocos que abrem e fecham (**▾ Tudo** / **▸ Tudo**), com busca e botão 🛒. Visível para mestre e jogadores, como a aba era. Os itens continuam no Mercado e os parceiros no Compêndio.
- **🐉 Adicionar ameaça no VTT (`js/vtt-ameaca.js`, `css/vtt-ameaca.css`, ganchos em `js/vtt-menu.js` e `js/vtt.js`):**
  - **Só o mestre** (em mesa pessoal, o dono): botão **🐉 Ameaça** na barra do topo e **“🐉 Ameaça aqui…”** no botão direito do mapa vazio. A janela lista as 429 criaturas de *Ameaças de Arton* e as 181 do *Bestiário de Arton* com busca, filtro de livro, ND e tipo e **ficha completa** (▸) antes de adicionar.
  - **Opções:** quantidade (1–20, em fileira/bloco), começar **oculto** dos jogadores (padrão), ocultar PV/PM, ocultar o nome (???), numerar (Orc Combatente 1, 2, 3…) e **entrar na iniciativa já rolada** (d20 + Iniciativa da ficha). As escolhas ficam salvas neste navegador.
  - **O token nasce pronto:** nome, PV, PM, Defesa, deslocamento (m) e tamanho (Minúsculo 0,5 q · Pequeno/Médio 1 · Grande 2 · Enorme 3 · Colossal 4). Guarda `am` (id da ameaça) e `imod` (Iniciativa), então **🎲 Rolar iniciativa de todos** também funciona para ameaças e **⧉ Duplicar** mantém a ficha.
  - **Painel lateral (selecione o token):** Iniciativa, Percepção, Fort/Ref/Von com botão de rolar, **ataques lidos da ficha do livro** (bônus, dano e margem/multiplicador de crítico) e ficha completa/copiar. As rolagens vão para o chat da mesa.
  - **Botão direito num token-ameaça:** **⚔️ Atacar** (escolha o ataque; compara com a Defesa do alvo e traz os botões 💥/½/🛡/✚ como nas fichas) e **🐉 Ficha da ameaça**. Manobras de combate continuam só para tokens com ficha.
  - **📜 Mini ficha da ameaça:** duplo clique no token-ameaça (ou botão **📜 Mini ficha** no painel / “Mini ficha da ameaça” no botão direito). Janela arrastável, redimensionável e minimizável (duplo clique no título), com: **PV/PM/Defesa/deslocamento editáveis** + 💥 dano (PV temporário primeiro) / 💚 cura; **🎲 Testes** (Iniciativa, Percepção, Fort/Ref/Von e **todas as perícias** da ficha, inclusive o bônus entre parênteses, ex.: “Furtividade +25 (em áreas de Tormenta)”); **⚔️ Ataques**; **✨ Habilidades** com um botão **🎲 por dado do texto** (“4d6 ácido”, “2d12 trevas”) e **🔷 Usar −N PM** (gasta o PM do token e avisa no chat; recusa se faltar PM) e etiqueta de CD.
  - **🖼️ Foto da ameaça:** no topo da mini ficha — **📁 Foto do aparelho** (reduzida, vira a imagem do token), **🔗 Link** ou 🗑 para tirar. **💾 Usar nas próximas** guarda a foto neste navegador para aquela criatura: tokens novos dela já entram com a foto (e os já no mapa sem foto também recebem).
  - **💎 Tesouro:** a mini ficha mostra o tesouro do livro (Padrão/Metade/Dobro/Nenhum + itens específicos) e **💎 Sortear tesouro** rola pelas tabelas 8-1/8-2 do Escudo do Mestre (`msTesouro` em `js/mestre.js`, ND da criatura e modificador do livro). O resultado aparece na mini ficha e vai para o chat da mesa (segue a opção “enviar ao chat” do Escudo). Também há 💎 no painel e no botão direito do token. Itens específicos (couro de dragão, éter elemental etc.) aparecem em “Também no livro”, sem rolagem.
  - Os ataques são lidos do texto transcrito (“Mordida +16 (1d8+9, 19/x3)”); em 4 criaturas com formato incomum (ex.: Orc Rei, Sangue do Ayrrak) o ataque pode precisar ser rolado à mão. Nada muda no Supabase.
- **☁️ Uma Visita a Vectora (`js/data/vectora.js`, `js/vectora.js`, `css/vectora.css`):**
  - **Mercado:** novo livro "Uma Visita a Vectora" (filtro de livro, selo VECTORA) com 65 itens, serviços e melhorias das lojas do Mercado Voador (transporte, hospedagem, Rito da Troca Vital, criaturas e construtos, engenhocas, catalisadores, poções, etc.), com preços e página do livro. Vão para o carrinho e para a ficha como qualquer item.
  - **Compêndio → Parceiros:** coruja conselheira, glop de guarda, mecanosservos (ajudante e guardião) e guia urbano.
  - **Aba ☁️ Vectora:** visão geral e regras de exploração (com rolagem do modificador de preço), 11 setores com 44 lojas/pontos de interesse (donos, ofertas ligadas ao carrinho), Conselho dos Seis, Milícia, Sangue Sombrio, incursões (Quartel, Catedral Invertida, Garganta do Caos), encontros aleatórios com rolagem (1d6 do dia e 1d20) e fichas dos 6 NPCs (copiáveis), com busca.
  - Textos resumidos com os números do livro; cada entrada cita a página. Para abrir a página original, carregue o PDF do livro num item do Mercado.
- **🖱️ Menu de botão direito no VTT (`js/vtt-menu.js`, `css/vtt-menu.css`, gancho em `js/chat.js`):**
  - **No token:** ⚔️ **Atacar** (lista as armas da ficha do token selecionado), 🥋 **Manobra de combate** (Agarrar, Derrubar, Desarmar, Empurrar — Luta × Luta — e Fintar — Enganação × Reflexos), 🔍 **Analisar** (Defesa, PV/PM, Fort/Refl/Vont e RD, respeitando o que o mestre ocultou), 💥 **Aplicar dano…**, ✚ **Curar…**, 📜 abrir ficha, ⏱️ iniciativa, 🙈 ocultar, ⧉ duplicar e 🗑 remover.
  - **Quem ataca:** o token **selecionado** (clique nele antes); o alvo é o token em que você clicou com o botão direito. Se clicar com o direito no próprio token selecionado, o menu pede para clicar no alvo (Esc cancela).
  - **No mapa vazio:** novo token aqui, trocar de ferramenta (medir, círculo, cone…), limpar medição, centralizar vista, rolar iniciativa.
  - **Chat da mesa:** o ataque usa a mesma janela de modificadores da ficha e compara com a Defesa do alvo (ACERTOU/ERROU; se errou, o dano não aparece). No dano saem os botões **💥 −N**, **½**, **🛡 −RD** e **✚ +N**, que mexem no PV do token e da ficha ligada (PV temporário primeiro). Só o mestre ou o dono do token consegue aplicar. Manobras mostram vencedor e o efeito.
  - **Arrastar** com o botão direito continua movendo a vista; no celular, **segure o dedo ~0,5 s**. Nada muda no Supabase (os botões vão dentro de `partes`).
- **🖼️ Retrato da ficha como ícone na campanha (`js/nuvem.js`, `js/vtt.js`, `js/fichas/retrato.js`, `css/nuvem.css`):**
  - Na lista de fichas da campanha (e na janela de entregas), o 🧙/👹 vira a **imagem da Aparência** do personagem, com o mesmo enquadramento. Sem imagem, continua o emoji.
  - A imagem é baixada em lotes, reduzida a miniatura e guardada em memória; só baixa de novo quando a imagem da ficha muda (a ficha ganha um carimbo `imgv` ao trocar ou apagar o retrato).
  - No VTT, token ligado a uma ficha **que ainda não tinha imagem** passa a pegar o retrato sozinho (antes só pegava na hora de colocar o token no mapa). Token que já tem imagem não é trocado; para atualizar na mão use o botão de imagem da ficha no painel do token.
- **🧹 Limpar rolagens no Escudo do Mestre:** botão ao lado dos sorteios de tesouro apaga o histórico mostrado no Escudo (aba Regras e janela do VTT). O chat da mesa não é alterado.
- **💎 Tabela de tesouro do Escudo do Mestre atualizada pela planilha oficial "T20 – Tabela de geração de tesouros" (`js/data/tabelas-tesouro.js`, `js/mestre.js`):** os itens sorteados agora vêm também de **Ameaças de Arton (AA)**, **Deuses de Arton (DA)** e **Heróis de Arton (HA)** — o resultado mostra `[livro p. página]` dos que não são do básico (sem o livro, role de novo ou use o próximo da lista, como diz a planilha). A tabela por ND (1/4 a 20) já era idêntica e não mudou.
  - **Novas listas:** 96 itens diversos, 100 armas, 29 armaduras/escudos (com Broquel, Escudo torre, Escudo de vime…), 26 esotéricos, melhorias de arma/armadura/esotérico (Balístico, Deslumbrante, Farpada, Potencializador…), encantos de arma e de armadura/escudo ampliados, acessórios menores/médios/maiores com o preço da planilha, 69 poções e itens específicos de arma, armadura e esotérico.
  - **Esotéricos mágicos:** o d6 do item mágico agora é 1-2 arma · 3 armadura/escudo · **4 esotérico (com encantos próprios)** · 5-6 acessório (antes o 4 caía em acessório). 91-100 no d% do encanto dá o item específico (inclusive esotérico específico).
  - **Marcadores respeitados:** encantos/melhorias que contam como dois (e re-sorteio se só resta um), encantos só de armadura × só de escudo, encantos de esotérico que exigem 2+ encantos e material especial (1d6).
  - **Poções:** a tabela vai a d% 120; com **+%** (+20) é possível chegar às poções 101–120 (Curar Ferimentos 11d8+11, Pele de Pedra aprimorada, Transformação em Dragão…).
- **🛡️ Escudo do Mestre começa minimizado na aba Regras:** clique no título para abrir (o estado é lembrado enquanto a página estiver aberta). Na janela do VTT ele continua abrindo já aberto.
- **🛡️ Escudo do Mestre no VTT (`js/vtt-escudo.js`, `css/vtt-escudo.css`):** botão **🛡️** na barra flutuante da esquerda (só o mestre vê; em mesa pessoal/local, o dono) abre uma janela com o mesmo Escudo da aba Regras — referência rápida, teste estendido/misto, surpresa, objetos, XP, tesouro, Baralho do Caos, Joia da Alma, riqueza e Espada-Deus. A janela **arrasta** pelo cabeçalho (duplo clique minimiza), **redimensiona** pela alça do canto, tem **↻** (recarrega a lista de fichas) e **✕**. Os sorteios continuam indo para o chat da mesa. Posição e tamanho ficam salvos neste aparelho. Nada muda no Supabase.
- **🛡️ Escudo do Mestre — lacunas dos caps. 5 e 8 preenchidas (`js/mestre-extra.js`, carrega depois de `mestre.js`):**
  - **Referência nova (abas recolhíveis):** testes mistos/abertos/em grupo e interrupções; custos especiais (componente material, penalidade e sacrifício de PM); habilidades gerais que faltavam (Agarrar Aprimorado, Escalada, Escavação, Natação e Voo com a queda de 150 m/rodada); duração (áreas, descarregar, morte e duração); objetos e testes de resistência; Tabela 5-4 de armas, armaduras e escudos com a escala de PV; Percebendo os Inimigos e Atrasar com vários atrasos; Mapa de Batalha; Espada-Deus.
  - **🏊 Teste misto:** todos rolam contra a CD e, entre os aprovados, o maior total vence (empate → maior bônus → desempate rolado). Modo “só oposto” também. Traz o bônus da perícia direto das fichas.
  - **👁️ Surpresa:** Percepção dos personagens contra a Furtividade dos inimigos (ou CD fixa), com Esquiva Sobrenatural reconhecida nas fichas e o lado dos inimigos tratado (surpreendidos, ninguém percebe ninguém = sem combate).
  - **⏳ Atrasar:** mostra até que contagem a ação pode esperar (−10 menos a Iniciativa).
  - **🧱 Objetos:** Tabela 5-4 completa, versões reduzida (PV ÷2), aumentada (×2) e gigante (×5), categoria mágica (+10/+20/+40 em PV e RD), Defesa por tamanho (+5 em movimento), resistência do objeto e **aplicar dano descontando a RD** até destruir.
  - **💼 Recompensa de missão (Tesouro em Outras Situações):** rola o tesouro equivalente ao do combate para criaturas “sem tesouro” — uma vez por criatura ou uma vez no ND do combate; vai ao chat da mesa como os demais sorteios.
  - **🧗 Teste estendido:** agora tem **penalidade por falha** (−2 cumulativo nos testes seguintes ou **3d6 de dano rolado a cada falha**), botões de **interrupção** (conta como falha ou falha total) e o registro de **perícias já usadas** (avisa ao repetir, para testes abertos e ajuda). Tudo salvo no navegador.
- **🗡️ Espada-Deus automatizada (artefato, p. 346) — `js/fichas/base.js`:** ao entrar no inventário (Compêndio, Mercado ou o botão **🗡️ Dar à ficha** no Escudo do Mestre) vira arma equipável: **2d12**, **ameaça 16** (19 dobrada pela ameaçadora = 17, +1 da precisa), **+6 em ataque e dano** (pungente/atroz +2, magnífica +4), **ignora RD** e **crítico afeta imunes** (avisos nas rolagens). **Quem não tem 15 níveis em classes com Luta como perícia inicial erra todos os ataques** (ficha e mini-ficha do VTT). As classes consideradas estão em `ED_CLASSES` (Bárbaro, Bucaneiro, Caçador, Cavaleiro, Guerreiro, Lutador, Paladino) — ajuste ali se a sua mesa usar outra lista. Veloz (Ataque Extra só com a arma) fica como descrição.
- **⛪ Glórienn, Keenn, Ragnar e Tauron (A Libertação de Valkaria, pp. 12–14):** entram no campo **Divindade** e nas devoções de classe, com 13 poderes concedidos novos; os poderes que já existiam agora também listam esses deuses. **Desprezar Cura** soma ataque, dano e RD automaticamente.
- **✨ Origem modular “Criação dos Deuses” (A Libertação de Valkaria, pp. 189–191) — `js/data/libertacao-valkaria.js`:** digite a origem na ficha e use o botão **Escolher** para definir o deus (23 opções), a energia do espírito (redução de trevas ou luz 5) e quem escolheu (sorteado/mestre = +1 PM). Inclui o poder geral **Escolhido dos Deuses**, que também pode ser pego sem a origem. Filtro de livro novo no Compêndio.
- **🔨 Fabricar e ⚙️ Auto na mini-ficha (VTT):** a mini-ficha ganhou duas abas que reaproveitam as telas da ficha. **🔨 Fabricar** tem todos os modos (item, poção/pergaminho com aprimoramentos, mágico específico, projetos, consertar, identificar, sustento), mesa de teste e a opção 🆓 de fabricar de graça; o item fabricado vai para o inventário da ficha do token. **⚙️ Auto** lista poderes, magias, itens e parceiros com seus efeitos: ligar/desligar, usar/tirar itens, editar valor, origem e alvo, adicionar ou remover efeitos e ver o total por alvo. Só quem pode editar a ficha altera algo; as rolagens vão para o chat da mesa. Dica: amplie a mini-ficha pela alça do canto.
- **🎲 Rolagem sempre começa em Normal:** o modo da barra (Normal/Vantagem/Desvantagem) não fica mais gravado entre visitas — ao abrir o site volta a **Normal**. Shift+clique = vantagem e **Alt+clique** = desvantagem (Ctrl/Cmd+clique não ativam mais a desvantagem por engano).
- **🔷 Limite de PM por magia (efeito, alvo `limpm`):** novo alvo nas abas ⚙️ Automação e 🧪 Efeitos para poderes, habilidades, itens e magias que aumentam quanto PM você pode gastar numa magia. Aceita número ou fórmula (`1`, `2`, `@int`, `@car`, `@nivel/2`…); em ＋ Efeito… há atalhos **+1**, **+2** e **+ cada atributo**. Soma ao nível de personagem na calculadora de magia e na janela de lançar magia (antes do ×2 do ritual) e aparece como “+ N de efeitos” no texto do limite. Soma-se ao campo manual “Bônus no limite de PM” e aos modificadores da calculadora. Código: `limpm` em `EFALVO` (`base.js`), `AU_PRE` (`automacao.js`) e `magModel` (`calc.js`). Obs.: efeitos temporários de token do VTT não têm esse alvo.
- **📌 Origem do efeito (aba ⚙️ Automação):** cada efeito tem o campo **Origem do efeito** para escrever de onde ele vem (ex.: “Poção do Mago”, “Bênção de Lena”). O nome aparece no efeito e no detalhamento do **Total automático por alvo**. Fica salvo no efeito (`org`).
- **＠ Bônus com variáveis:** em todo campo de bônus/penalidade (janela de testes, ataque e dano, janela de lançar magia — dano, CD e ajuste de PM —, mesa de teste e modificadores da Fabricação) dá para usar `@` além de número e dado: `+@int`, `−@for`, `@nivel`, `@meio`, `@treino`, `@car*2`, `1d6+@sab`, `@luta`… (as mesmas variáveis das macros). Contas simples como `@int*2` ou `@nivel/2` funcionam (arredonda para baixo). Modificadores salvos na Fabricação com `@` ficam dinâmicos: acompanham a ficha.
- **🆓 Fabricar de graça:** na Fabricação, marque “Fabricar de graça (já tenho a matéria-prima)” para não descontar a matéria-prima da bolsa (vale também ao iniciar projetos).
- **▸ Expandir / minimizar itens no inventário:** clique no nome do item (ou na setinha ▸) para abrir os detalhes — descrição, categoria, espaços, preço, estatísticas de arma/armadura, **melhorias**, **encantos**, aprimoramentos de poções/pergaminhos, custo de uso e automação. Clique de novo para minimizar. Os botões **▾ Expandir todos** e **▸ Minimizar todos** ficam no fim do inventário. O estado não é salvo na ficha.
- **🧪 Fabricação de poção/pergaminho com aprimoramentos:** ao escolher a magia aparecem os aprimoramentos dela, cada um com **− ＋** (quantas vezes quiser), como na janela de lançar. O campo **Ajuste de PM** aceita número **negativo** para reduzir. PM final = custo da magia + aprimoramentos + ajuste (mínimo 1), e isso muda o preço (T$ 30 × PM²) e a CD (20 + PM). O item fabricado traz na **descrição** os aprimoramentos aplicados (com ×N) e o ajuste de PM — também visíveis ao expandir o item. Vale para poção **e** pergaminho (no livro, aprimoramento de pergaminho é só na ativação; aqui fica a critério da mesa).
- **🎒 Automação do poder “Inventário organizado” (Jogo do Ano, p. 130):** basta o poder estar na ficha (aba Poderes) — sem configurar nada. O **limite de carga soma sua Inteligência** (já com bônus de efeitos) e os itens que ocupam **½ espaço passam a contar ¼** (a lista de itens mostra “0,5 → 0,25 esp. 🎒” e a barra de Carga mostra “🎒 +Int”). Para desligar, use o botão de ligar/desligar do poder na aba Automação. Código: `podAuto`/`espEf` e `derive()` em `js/fichas/base.js`.
- **📦 Atualização do Bestiário de Arton (“Baú Secreto dos Monstros”) — `js/data/bau-monstros.js`:** o conteúdo entra no livro **Bestiário de Arton** (Compêndio e Mercado), não como livro separado.
  - **Raças:** **Drigg** (Des +2, Sab +1, For –1; Pequeno, natação, Faro, Arsenal Primitivo) e **Khelk'kar** (For +2, Con +1, Car –2; Grande, Ferrão, Pinças, Anatomia Incomum), com todas as habilidades de raça.
  - **8 poderes de raça novos** (opcionais, como os de Heróis de Arton): Artesão de Ossos, Braços Mutantes, Cauda Preênsil, Chifrada Revidante, Galope Atropelador, Magia Sedutora, Marca de Beluhga e Pressionar. A **Tabela 1** foi aplicada: Drigg, Elfo-do-Gelo, Khelk'kar, Lâmia, Manotauro, Salamandra e Vampiro agora aparecem na lista de raças dos poderes que podem escolher.
  - **Golem:** chassis **Palha** e **Topiaria**.
  - **Mercado:** Bomba Óssea e Osso Entalhado (arma, armadura/escudo e esotérico, +T$ 300 cada) — Artesanato de Ossos Drigg.
  - **Errata do Bestiário de Arton aplicada** (`js/data/bestiario.js`): Manotauro com Sabedoria –1; Vampiro com +1 (não +2) em dois atributos; tipos “monstro (lâmia)” e “espírito (salamandra)”; chacal é Montaria (Pequeno); grifilho é animal. Itens da errata que não existem no site (Saedius Cabicillus, Nogg, a magia Megalon) não precisaram de mudança.
- **🔀 Trocar de mesa no VTT:** na barra do topo (ao lado do título) há um seletor com **🏠 Pessoal (local)** e todas as **campanhas** em que você está (★ = você é o mestre). Escolher uma delas troca a mesa na hora, sem fechar o VTT; o chat/mesa de rolagens passa a seguir a mesa escolhida e volta ao normal ao fechar. Alterações pendentes são salvas na mesa de origem antes da troca.
- **✨ Janela de lançar magia + 🎯 valor máximo + macros de chat:** ao clicar em **Lançar** (aba Magias e mini-ficha do VTT) abre uma janela (`js/fichas/magia-janela.js`, `css/magia-janela.css`) com **aprimoramentos** (+/− quantas vezes quiser, com custo e dano extra), **ajuste de PM** (negativo reduz), **custo pela metade**, modificadores prontos (Foco em Magia, Ampliada, Acelerada…), **bônus/penalidade no dano e na CD**, observação e prévia do custo/dano. O custo (PM + contadores + custo das macros) é gasto de uma vez, temporários primeiro. Nas janelas de **magia e de testes** há a opção **🎯 Rolar o valor máximo possível** (d20 = 20 e dados no máximo) e, em **➕ Adicionar macro**, além das macros da ficha aparecem as **macros de chat** (atalhos `/def`). Desligando o botão 🪟 Janela de modificadores, “Lançar” volta a gastar o custo base e rolar direto.
- **Jogador remove o próprio token + bandeja só com clique duplo (VTT):** o dono do token (e o mestre) pode removê-lo pelo botão **🗑 Remover token** — agora também no painel de tokens vinculados a uma ficha — ou pela tecla **Del**; o jogador confirma antes e a ficha **não** é apagada. Na bandeja de fichas (embaixo), o clique simples não faz mais nada: o token só entra no mapa com **clique duplo** na ficha ou arrastando até o mapa.
- **Janela de teste com macros e vários dados:** a janela que abre ao rolar atributo, perícia, ataque ou dano (e na mini-ficha do VTT) ganhou: **➕ Adicionar macro** — marque macros da ficha e os bônus e dados extras delas (as partes sem d20) somam na rolagem; macros com custo gastam PM/PV/contadores ao rolar, e a rolagem mostra “macro: nome”. **🎲 Rolar vários d20** — 2 a 10 dados: *pegar o melhor*, *pegar o pior*, *descartar o menor* ou *descartar o maior* (usa a mesma notação do chat: `3d20kh1`, `kl1`, `dl1`, `dh1`). No **dano**: **🔁 rolar várias vezes** e ficar com o maior ou o menor total. Partes de macro com d20 não entram (ex.: “Ataque: 1d20+@luta−2”); para essas, rode a macro direto.
- **🎵 Mostrar player arrastável:** o botão pode ser arrastado para qualquer lugar da tela; a posição fica salva neste aparelho e o duplo clique volta ao lugar original. Um arrasto não conta como clique.
- **🟢 Quem está na mesa:** em campanha online aparece o contador “🟢 N na mesa” (clique para ver a lista; o mestre vem com 👑), também arrastável, e quando um jogador entra surge o aviso “👋 Fulano entrou na mesa” (e “🚪 saiu da mesa”). Usa o Realtime Presence do Supabase: não grava nada e não precisa rodar SQL.
- **Nome do token + ocultar (VTT):** o nome fica sempre **acima do token** (em qualquer zoom). O mestre pode **ocultar o token inteiro dos jogadores** (caixa “🙈 Ocultar o token dos jogadores” ou tecla **H** com o token selecionado; ele aparece esmaecido para o mestre). Novo: **🙈 Ocultar o nome** — o mestre ou o dono do token marca a caixa e os outros veem **???** no lugar do nome (no mapa, na iniciativa e nas rolagens); quem ocultou continua vendo o nome, com 🙈 na frente. Nada muda no Supabase: a opção viaja junto com os dados do token.
- **Barras de PV/PM dentro do token (VTT):** as barras de vida e mana agora ficam **dentro do quadrado do token**, coladas na borda de baixo (PV em cima, PM embaixo), em vez de aparecerem fora, abaixo dele. Os números, as barras ocultas pelo mestre e a camada de PV/PM temporários funcionam como antes. Nada muda nos dados nem no Supabase.
- **Pastas na bandeja de fichas do VTT (💾 locais + 🏰 da campanha):** a bandeja agora mostra **uma seção por pasta**, inclusive as vazias — as pastas locais (as mesmas da aba Fichas) e, dentro de uma campanha, as pastas da campanha (as mesmas da aba Campanhas, com o nome da seção quando não são “Meus personagens”). O filtro 📁 lista todas.
  - **📁＋ Pasta:** cria pasta local ou da campanha (escolha a seção e a pasta-mãe). Pastas da campanha continuam sendo só a sua organização, salva neste navegador.
  - **Arrastar a ficha para uma pasta** da bandeja a move; **segurando Ctrl/Alt ao soltar, duplica** na pasta. Soltar no mapa continua criando o token. Funciona com mouse e dedo (no toque, use o ⇄).
  - **⇄ no cartão da ficha:** abre a lista de pastas com **Mover** e **Duplicar**. Entre local ↔ campanha só dá para duplicar: local → campanha cria uma ficha nova na campanha (a local continua com você); campanha → local cria uma cópia local. Duplicar para pastas de “Personagens dos jogadores” não é permitido; para NPCs, só o mestre.
- **Fichas locais no VTT (também em campanha):** a bandeja 📜 Fichas, o seletor “Token da ficha…” e o campo “Ficha vinculada” agora mostram, dentro de uma campanha, as fichas da campanha **e as suas fichas locais**, com as mesmas pastas da aba Fichas. Fichas locais ganham o selo 💾. Elas continuam guardadas só neste navegador: os outros jogadores veem o token (PV/PM, Defesa), mas não abrem a ficha. Nada muda no Supabase.
- **Janela de modificadores na mini-ficha (VTT):** clicar em atributo, perícia ou 🎲 de ataque abre a mesma janela da ficha — bônus/penalidade em número ou dado, vantagem/desvantagem, observação e (no ataque) **bônus de dano** — e a rolagem sai no chat da mesa. Botão **🪟** no topo da mini-ficha liga/desliga (é a mesma configuração da barra de rolagem da ficha). Desligada, Shift/Alt+clique e o modo da barra continuam valendo.
- **🎨 Layout flutuante no VTT (layout único):** o VTT usa só o layout flutuante — mapa em tela cheia e barras flutuantes: **ferramentas e zoom na direita** (só ícones), **Cenas / Mapas / Fichas / Painel na esquerda**, **＋ Token, Token da ficha, Iniciativa, Alcance e Jukebox no topo**, **bandeja de fichas embaixo** com avatares redondos (arraste para o mapa) e o painel lateral flutuante. As faixas de Cenas/Mapas e o painel começam recolhidos (abra pelos ícones da esquerda). O antigo botão 🎨 Layout e o layout padrão foram removidos; quem tinha o padrão salvo é migrado automaticamente. Nada muda nos dados nem no Supabase. Funciona também no celular.
- **Tirar mapa da cena sem apagar + arrastar no celular (VTT):** o mapa tirado da cena **continua na biblioteca** 🖼️ — é só arrastá-lo de volta (ou **＋**). Para tirar: **✕** ao lado do mapa em “Nesta cena”, botão **✕ Tirar da cena** (aparece ao selecionar o mapa), ou tecla **Delete/Backspace** com a ferramenta 🧩 Mapas (M) e o mapa selecionado. **Apagar de verdade** da biblioteca continua sendo o ✕ do cartão do mapa. No **celular/tablet** (toque) arraste **segurando ~0,3 s**: mapas da biblioteca → mapa, nome de uma cena ou pasta; cenas → pastas; pastas → dentro de outras (subpastas) ou “Sem pasta”. Com mouse continua como antes. Os botões ＋ ✕ dos cartões ficam sempre visíveis em telas de toque.
- **Passos de dano = Tabela 3-2 do livro** (`PASSOS_T` em `js/fichas/automacao.js`): −2 a +3 passos, com as formas alternativas do dado Normal (1d8 = 2d4; 1d12 = 2d6 = 3d4) e teto em 4d12. Vale para Adamante, automação, efeitos e calculadora.
- **Rolar vários dados e ficar com o melhor (macros e chat):** `3d20kh1` rola 3d20 e soma só o maior; `2d20kl1` fica com o menor; `4d6kh3` descarta o menor (também `dl`/`dh`). No editor de macros há o atalho 🎯 (quantos dados, lados, maiores/menores, quantos manter) e 3 exemplos novos. O dado mantido conta como d20 do ataque (margem de ameaça, 20 natural, 1 natural).
- **Deslocamento:** a ficha mostra o total em metros (“12 m”) ao lado do campo base, já somando efeitos e Automação; token e mini-ficha do VTT também usam o total.
- **Melhorias “melhoradas” não somam duas vezes:** Pungente (+2 ataque, pré-req. Certeira), Atroz (+2 dano, pré-req. Cruel) e Sob Medida (−2 penalidade, pré-req. Ajustada) valem o total da Tabela 3-8, como já era com Magnífica/Guardião nos encantos.
- **Melhorias sem limite e em lote:** marque quantas quiser de uma vez na janela ✨ (a lista não volta mais ao topo a cada clique). Até a 4ª vale a Tabela 3-7; da 5ª em diante cada melhoria soma +T$ 9.000 e +5 na CD (`melCusto`, em `js/fichas/melhorias.js`).
- **Vários Materiais Especiais no mesmo item:** a melhoria Material Especial agora tem caixas de marcar (Adamante + Mitral etc.); cada material soma seu preço e seus efeitos. Itens antigos com um só material continuam funcionando.
- **Encantos sem limite:** o teto de 3 saiu. Do 4º em diante o preço continua dobrando (T$ 144.000, 288.000…) e a CD de Ofício sobe +5 (`encCusto`/`encCD`, em `js/fichas/encantos.js`).
- **Poderes de Cavaleiro (Heróis de Arton) conferidos com o livro:** texto da Honra Compartilhada e da Investida Convicta limpos (tinham vazado o quadro “Poderes de Paixão”); Paixões agora são ação livre e trazem as regras do quadro; as 3 posturas do cavaleiro custam 2 PM e ação de movimento (Quebra-Magia estava com 1 PM e nome em minúscula).
- **PV/PM temporários como nova camada na barra:** na ficha e no VTT, os temporários aparecem como um trecho de outra cor **na mesma barra**, logo depois dos atuais (ciano para PV, dourado para PM). Se atuais + temporários passarem do máximo, a barra se reajusta para caber tudo.
- **⭕ Alcance** no VTT agora começa **desligado**; ligue pelo botão quando quiser.
- **Jukebox → 📁 Do aparelho:** em Música, Ambiência e Efeitos, escolha um ou vários áudios do PC/celular. Ficam no navegador (IndexedDB) e **tocam só nesse aparelho** (jogadores da campanha não recebem o arquivo; use link para isso). Não entram em Exportar.
- **Modo escuro** é o padrão ao abrir (quem já escolheu outro modo mantém a escolha).

## 🐴 Parceiros de Deuses de Arton (`js/data/parceiros-deuses.js`)
- 18 novos parceiros do cap. 4 (Ameaças Divinas): Diabrete (familiar), Aspectos de Allihanna, Kallyadranoch, Khalmyr, Lin-Wu, Marah e Valkaria, Pilly, Luminar, Dragonete, Pégaso, Pégaso de Khalmyr, Gamo celestial e os gênios Yazzu, Jairuan, Gizzehi, Allaraz e Kemooz. Aparecem em “Do catálogo” (Parceiros) e no Compêndio, com filtro de livro **Deuses de Arton**.
- O livro não diz a qual dos 12 tipos cada parceiro especial pertence, então ficam como “Especial”.

## 🔴 Contadores (cargas de chi, marciais, arcanas…) (`js/fichas/contadores.js`, `css/contadores.css`)
- **Aba Principal → card “Contadores” → ＋ Contador:** cada contador é um quadradinho vermelho com **linha para escrever o nome** e **dois quadrados com valores** (atual / máximo). Botões − ＋ ↺ Encher, Zerar e ✕. Crie quantos quiser, com o nome que quiser (Chi, Carga marcial, Carga arcana…).
- **Gastar com poderes, magias e itens:** em **✎ Editar** de um poder, de uma magia ou de um item aparece **“Gasta contadores”**: escolha o contador pelo nome (a lista usa os nomes que você criou) e a quantidade; dá para pôr vários. O botão **Usar / Lançar** (e **⚡** nos itens) desconta os contadores **junto com os PM**; se faltar PM ou qualquer contador, nada é gasto e aparece o aviso. O custo aparece no botão e no cabeçalho do poder.
- **Faixa de contadores** no topo das abas 💠 Poderes e ✨ Magias, com − ＋ rápidos, para ver quanto resta enquanto usa.
- **Mini-ficha do VTT:** os contadores aparecem na aba 🎯 Resumo (valores editáveis e − ＋) e os botões de Usar/Lançar de poderes, magias e itens também gastam contadores.
- Os dados ficam na ficha (`f.cont`; custos em `gc` de cada poder/magia/item), então valem no Exportar/Importar e na sincronização ficha local ↔ campanha. Poderes vindos do catálogo não têm custo de contador até você editar.

## ✨ CDs extras (`js/fichas/cds.js`, `css/cds.css`)
- **Aba Principal → card “Recursos” → ＋ CD extra:** cada CD é um quadradinho com nome e valor. Clicar abre a janela com nome, número ou fórmula (`10+@meio+@car`, ou só `18`), a opção de somar os bônus gerais de CD e remover.
- **Automação / Efeitos / Plano de evolução:** cada CD extra aparece como alvo próprio (“CD extra: nome”) e recebe bônus separadamente.
- **Mini-ficha do VTT:** aparecem ao lado da CD principal. Dados em `f.cds`.
- As janelas de lançar magia e usar poder continuam usando a CD principal.

## 💸 Macros com custo (PM, PV, contadores) e temporários primeiro (`js/fichas/macros.js`, `js/fichas/contadores.js`)
- **Custo na macro:** em **🎲 Macros → ✎ Editar** há o bloco **“Custo ao rolar”**: **Custo em PM**, **Custo em PV** e **Gasta contadores** (qualquer contador da ficha, com a quantidade). O card da macro mostra os custos em chips (azul = PM, laranja = PV, vermelho = contador).
- **Ao rolar, o custo é descontado antes da rolagem — e sai dos PV/PM temporários primeiro**, só depois dos atuais. Ex.: 5 PM com 2 PM temp. e 8 PM atuais → ficam 0 temp. e 5 atuais. O texto do gasto (`−5 PM (2 temp.) · −1 Chi`) aparece no aviso e no detalhe da rolagem.
- **Tudo ou nada:** se faltar PM, PV (atuais + temporários) ou contador, a macro **não rola** e nada é gasto (aparece o aviso do que faltou). O botão **🎲 Testar** do editor rola **sem gastar**.
- **Onde vale:** aba Macros da ficha · aba 🎲 Macros da **mini-ficha do VTT** (precisa poder editar a ficha, pois gasta recursos) · comando **`/m Nome`** e atalho **`/nome`** do chat da Mesa (usa a ficha aberta).
- **Chat: gastar direto, sem macro.** `/gastar 2pm 1pv 1chi` ou só digitar **`-1 chi`**, **`-2 pm`**, **`-1 pv`**. Também dentro de uma rolagem, separado por `;` (ou no fim): **`3d6 ; -1 pv`**, **`1d20+@luta -1 chi`**. Vale `pm`, `pv` ou o nome de um contador da ficha aberta. Gasta antes de rolar, temporários primeiro; se faltar algo, nada é gasto e a rolagem não sai. Funciona também dentro de atalhos `/def` (ex.: `/def soco = 1d20+@luta ; -1 chi`) e em `/r`, `/gm`, `/eu`, `/pub`.
- **Temporários primeiro também em:** Usar/Lançar de poderes, magias e itens (ficha e mini-ficha) e na **calculadora de magias** (Lançar, Pagar manutenção, Gastar PM). Desfazer o último gasto devolve a parte certa aos PM temporários. O botão **Dano** de PV/PM já tirava dos temporários primeiro.
- **Exportar/Importar/Copiar macros:** os contadores são guardados pelo **nome**; se a ficha de destino não tiver um contador com esse nome, ele é **criado** (0/0, edite depois). O multiplicador de crítico (`cm`) agora também vai no Importar.

## 📘 Livro Básico mesclado ao Jogo do Ano
- O **Livro Básico** deixou de existir como livro separado: seus 177 itens da loja (armas, armaduras, equipamentos, alquímicos, serviços, animais, veículos etc.) agora fazem parte do **Tormenta20 — Jogo do Ano**, junto dos 249 itens que já eram dele (total de 426 itens no livro).
- No Mercado, o filtro de livros e o selo de cada item mostram só **Jogo do Ano**. Nenhum item tinha o mesmo nome e categoria nos dois livros, então nada foi duplicado ou perdido.
- Carrinhos já salvos continuam valendo: as chaves antigas `B|…` são convertidas para `J|…` ao abrir o site.
- Os itens vindos do Livro Básico têm o campo `lp:1` em `js/data/items.js`: as páginas deles ainda seguem a paginação antiga, então o botão de abrir o PDF numa página específica não aparece para eles (a descrição continua na ficha do item).
- No catálogo (poderes, magias, classes etc.) e no Compêndio já era tudo “Jogo do Ano”; o filtro de livro só tem essa opção, e as fontes “Tormenta 20 Básico - Edição do Ano” já eram contadas nela.

## 🔞 Prazeres de Arton (pacote opcional 18+ — `prazeres/`, `js/prazeres.js`)
- **Aba ⚖️ Regras → “Usar Prazeres de Arton”**, logo abaixo do Mitos. Ligado (com confirmação de 18+), carrega `prazeres/prazeres-de-arton.js`: 9 raças/variantes, 9 classes, 10 origens e 307 poderes (v1.1.0, conferido com o PDF “Prévia 1”), mais um bloco de regras de referência no cartão. Desligado, tudo some. Funciona junto ou separado do Mitos. Veja `prazeres/LEIAME.md`.

## 📜 Mitos de Arton (pacote opcional — `mitos/`, `js/mitos.js`)
- **Aba ⚖️ Regras → “Usar Mitos de Arton”:** interruptor no topo. Ligado, o site carrega `mitos/mitos-de-arton.js` e acrescenta ao catálogo 37 raças, 27 classes (8 novas + 19 variantes), 26 origens e cerca de 1.200 poderes e habilidades (raças modulares, extras, variantes, golens, poderes de classe, gerais, da Tormenta, raciais e de grupo); desligado, tudo some. A escolha fica salva (`arton_mitos_v1`) e o pacote é recarregado ao abrir o site.
- Os dados ficam **numa pasta separada** (`mitos/`), pensada para ir depois para outro repositório: no cartão, “Onde está o arquivo?” permite trocar o endereço (GitHub Pages ou jsDelivr). Veja `mitos/LEIAME.md`.
- Compêndio: novo livro **Mitos de Arton** no filtro de Poderes; em Raças, Classes e Origens, busque “Mitos de Arton”. Cartões de raça e de classe mostram quadros laterais (campo `x`); os de classe também têm tabela de níveis e história.
- Fichas já salvas não mudam; o carregamento funciona abrindo o `index.html` direto (sem servidor).

## 💞 Vínculos no VTT (`js/vtt-vinculos.js`, `js/vinculos-app.js`, `css/vinculos.css`, `supabase/vinculos.sql`)
Adaptação enxuta do módulo Foundry *Stylish Relationship Tracker*. Botão **💞 Vínculos** na barra esquerda do VTT (grupo Referência).
- **O que tem:** vínculos de cada personagem (escolha a ficha no topo) com **pessoas e organizações**; 7 categorias (Companheiro, Rival, Mentor, Confidente, Enigma, Parente, Destino); **rank** com progresso em passos (＋/− direto no cartão; padrão 10 ranks × 3 passos, configurável); **polaridade negativa** (rivalidade, rank em vermelho); **situação** (Morto, Desaparecido, Ferido, Preso); **diário** com data (sobe/desce de rank também é registrado); imagem por link, do aparelho (vira JPEG de 160 px) ou **preenchida de um token/ficha**; **🙈 oculto** (só criador e mestre veem — filtrado no servidor); **✦ Mapa de constelação** (quanto maior o rank, mais perto do centro). Som e aviso ao subir/descer de rank (sintetizado, sem arquivos de áudio; 🔔 liga/desliga).
- **▦ Quadro (página inicial):** um cartão por NPC/organização com a afinidade de cada personagem em **5 corações** (1–5 vermelho, 6–10 roxo, 11–15 dourado, 16–20 ciano; negativo = coração partido). Clique numa linha para abrir o menu individual (notas no diário; 📝 marca quem tem nota). O mestre tem **✎ Editar várias afinidades**: −/＋ por personagem ou em **Todos** do cartão. Vínculos com o mesmo nome formam um cartão só.
- **Por que é leve:** só um carregador de ~1 KB entra na página; o módulo (~20 KB) e o CSS só são baixados na primeira vez que alguém clica no botão. Online é **uma linha por vínculo** (gravação pequena, atrasada 350 ms para juntar cliques, tempo real incremental sem reler a lista); o mapa é um SVG montado só quando algo muda; sem laços de animação e sem arquivos de som. Segue as cores do tema do site e o modo 🍃 Eco.
- **Permissões:** mestre mexe em tudo; jogador vê os vínculos não ocultos e edita só os que criou.
- **Mesa local:** salva no navegador (`arton_vinculos`). **Online:** rode `supabase/vinculos.sql` UMA vez no SQL Editor.
- **Não portado do módulo Foundry:** presentes, macros/itens de recompensa por rank, 6 temas visuais, sincronização entre personagens e mapa de organizações com layout automático (dependem do Foundry).

## 🗺️ VTT — mesa tática (`js/vtt.js`, `css/vtt.css`, `supabase/vtt.sql`)
- **Abrir:** botão **🗺️ VTT** no topo, ou **🗺️ Mesa tática** dentro de uma campanha. Fora de campanha o mapa é local (fica no navegador); dentro dela é compartilhado em tempo real.
- **Tokens:** nome, cor, imagem (URL), tamanho 1×1 a 4×4, **PV, PM, Defesa** e **deslocamento (m)**. Barras de PV/PM e selo de Defesa aparecem no token. Botões **Dano/Cura** em PV ou PM. **📜 Token da ficha…** cria o token já com PV/PM/Defesa/deslocamento/retrato da ficha; **↻ Puxar da ficha** atualiza depois.
- **Régua de deslocamento:** ao arrastar um token aparece o caminho e a distância (verde; **vermelho** se passar do deslocamento). **⭕ Alcance** desenha em volta do token selecionado três círculos só com borda preta: curto 9 m, médio 30 m e longo 90 m (seguem os metros por quadrado da cena). O selo de Defesa tem tamanho fixo, não cresce com o zoom.
- **Medidas (aparecem para os outros jogadores):** 📏 régua · ⭕ círculo (raio) · 📐 cone · ➖ linha (largura ajustável) · ⬜ quadrado. Teclas: V R C K L Q; Esc apaga a medida.
- **Cena (mestre):** imagem de fundo por URL, px da imagem por quadrado, metros por quadrado (padrão 1,5 m), regra de diagonal (1 / alternada / real), ângulo do cone, grade ligada/desligada, deslocamento da grade. **Diagonal custa o dobro ao mover token** (opcional, só o mestre liga): na régua de deslocamento ao arrastar um token, cada quadrado andado na diagonal conta 2 e o reto conta 1 (ex.: 3 retos + 2 diagonais = 7 quadrados). Vale **só para mover tokens** — régua, círculo, cone, linha, quadrado e alcance seguem a regra de diagonal normal. Fica salva na cena e vale para todos; não precisa rodar SQL.
- **Imagem do mapa por link ou do aparelho:** em *Cena → 📁 Do meu aparelho* o arquivo fica guardado só no navegador (IndexedDB); **nada é gravado no Supabase** (a campanha guarda apenas o nome e a largura original). Em campanha, a aba do mestre envia uma cópia (JPEG de até 2048 px, em pedaços) pelo *broadcast* do Realtime — o servidor só repassa, não grava — e o aparelho de cada jogador a guarda localmente. Quem entra depois pede a imagem automaticamente (o mestre precisa estar com o VTT aberto); se não der, o botão “Escolher o mesmo arquivo” serve de plano B. A grade usa a largura original, então a escala é a mesma para todos. Um link de imagem continua aparecendo para todos sem envio.
- **Imagem do token:** link, arquivo do aparelho ou **🖼 Da ficha** (a imagem da ficha, com o enquadramento dela, vira um quadradinho de 128 px que é sincronizado com o token).
- **Token ↔ ficha:** ao vincular um token a uma ficha (ou criá-lo por “Token da ficha…”), **PV e PM atuais** valem nos dois sentidos (dano/cura no token mexe na ficha e vice-versa, respeitando quem pode editar a ficha); PV/PM máximos, Defesa e deslocamento vêm da ficha. Em campanha, na primeira leitura o token compartilhado vale para PV/PM.
- **Mini-ficha:** duplo clique no token (ou 📜 no painel). Mostra PV/PM editáveis, Defesa, deslocamento, CD, RD, atributos, ataques e perícias; cada botão **rola no chat da mesa**. A janela é arrastável; 📜 abre a ficha completa.
- **⚔️ Iniciativa (mestre controla):** adicione tokens (＋ Sel. / ＋ Todos), **🎲** rola d20 + Iniciativa da ficha e ordena, **↕** reordena pelos valores, ‹ › movem na fila, clicar no avatar **dá o turno** a quem você quiser. **◀ ▶** voltam/avançam o turno (o fim da fila avança a rodada); **⏮ ⏭** voltam/passam a rodada. O token da vez ganha um anel dourado no mapa, e o jogador recebe “É a sua vez”. Jogadores editam só o valor de iniciativa dos próprios tokens.
- **Painel lateral compacto e minimizável:** o painel de token/ficha ficou mais estreito (240 px) e com letras menores. O botão **»** no topo dele (ou **☰ Painel** na barra) minimiza; a aba **«** na borda direita do mapa reabre. Dá para mudar a largura **clicando, segurando e arrastando** a borda esquerda do painel. No celular ele começa minimizado.
- **📜 Bandeja de fichas (arraste para o mapa):** faixa abaixo da barra com as fichas prontas — do jogador: as que ele pode editar; do mestre: todas da campanha. **Arraste** o cartão até o mapa (mouse ou dedo) e o token da ficha nasce ali (o jogador vira dono; PV/PM/Defesa/retrato vêm da ficha). Um clique no cartão coloca no centro. Se a ficha já tem token, soltar de novo só **move** o token (sem duplicar). Há busca, filtro por pasta e botão ▴ para recolher; **📜 Fichas** na barra mostra/oculta a faixa.
- **Pastas no VTT:** a bandeja, o seletor **📜 Token da ficha…** e o campo *Ficha vinculada* agrupam as fichas pelas mesmas pastas da aba Fichas (e pelas da aba Campanhas, nas fichas de campanha).
- **Token dentro da mini-ficha:** para tokens com ficha, o painel lateral só mostra um atalho; Dano/Cura ficam na aba 🎯 Resumo e o resto (nome, iniciativa, tamanho, cor, ficha vinculada, imagem, oculto, dono, remover) na aba 🎭 Token. Clicar num token com ficha já abre a mini-ficha. Tokens sem ficha continuam editados pelo painel.
- **Mini-ficha com abas:** 🎯 Resumo · 🎭 Token · 💠 Poderes · ✨ Magias · 🎲 Macros · 🎒 Itens. Cada aba é dividida em “pastas” recolhíveis (poderes por tipo, magias por círculo, macros por grupo, itens por categoria; o aberto/fechado fica salvo), com filtro de texto e descrição ao tocar no item. **Usar** (poder) e **Lançar** (magia) gastam PM da ficha e a magia rola o dano no chat; **🎲** rola a macro. 
- **Tamanho da mini-ficha:** letra com **A− / A+**, ou **clique e segure em “Aa” e arraste para os lados** (também Ctrl+roda sobre a mini-ficha); o **canto inferior direito** redimensiona a janela do mesmo jeito; **▁** minimiza. Tudo fica salvo neste navegador (`arton_vtt_ui`).
- **Iniciativa redesenhada:** faixa compacta com a rodada em destaque, botões agrupados (◀ Próximo ▶ · ⏮ ⏭ · ＋ Sel./＋ Todos · 🎲 ↕ ⏹) e cartões com o número de iniciativa, retrato, nome e barra de PV (verde/amarela/vermelha). O personagem da vez fica dourado e levemente erguido; quem está a 0 PV fica apagado e riscado. Os botões ‹ › ✕ de cada cartão aparecem ao passar o mouse.
- **⧉ Duplicar token** (botão no painel/na aba 🎭 Token da mini-ficha, ou **Ctrl+D**): cria uma cópia ao lado, com nome “X (2)”, **sem ficha vinculada** (não mexe em PV/PM de nenhuma ficha) e fora da iniciativa. Quem pode editar o token pode duplicá-lo; a cópia do mestre fica sem dono, a do jogador fica com ele.
- **🙈 Ocultar PV/PM dos jogadores (só o mestre configura):** no token, marque *Números de PV/PM*, *Barra de PV* e/ou *Barra de PM*. Os jogadores deixam de ver isso no mapa, na iniciativa e no painel; o mestre e o dono do token continuam vendo tudo. É um ocultamento visual: os valores ainda trafegam na conexão da campanha.
- **Permissões (servidor):** o mestre mexe em tudo, pode **ocultar** tokens e definir o **dono**; o jogador só move/edita tokens em que é dono (ao criar um token da própria ficha ele já fica como dono).
- **Ativar online:** rode `supabase/vtt.sql` no SQL Editor (depois do `schema.sql`). Sem isso o VTT local funciona normalmente.

## 🎵 Jukebox da mesa (`js/jukebox.js`, `css/jukebox.css`)
- **Abrir:** botão **🎵 Jukebox** no topo (ou dentro do VTT). O mestre controla; os jogadores ouvem e ajustam só o próprio volume.
- **Música:** link do **YouTube** (o vídeo aparece numa janelinha, para todos) ou link direto de áudio. Tags e filtros de humor (Combate, Social, Mistério, Magia, Viagem, Taverna). Barra de progresso clicável, anterior/próxima, repetir faixa.
- **Várias músicas ao mesmo tempo:** o botão **＋🎵** de cada música da biblioteca toca ela *junto* com as que já estão tocando (até 6 no total; clique em ⏹ na linha para tirar). Cada música tem seus controles (pausar, repetir, parar, barra de progresso) e um volume da mesa 🎚️ para o mestre. A principal (▶) continua sendo a das playlists; as extras saem sozinhas quando terminam.
- **Janelinha do player:** todo jogador pode **arrastar o canto ↘** para aumentar/diminuir (ou usar **−** / **＋**), **mover** pela alça ⠿ (duplo clique volta ao tamanho/lugar original) e **fechar** no ✕ — a música continua tocando e aparece o botão **🎵 Mostrar player** para reabrir (também há o botão 🪟 no painel do Jukebox). Tamanho, posição e “fechada” ficam salvos no aparelho.
- **Ambiência:** camadas que tocam **juntas**, cada uma com volume próprio (só link direto de áudio).
- **Efeitos (soundboard):** cartões com ícone e cor, volume, início/fim e loop; 🎧 toca só para o mestre.
- **Playlists:** criar, ordenar, 🔀 embaralhar, 🔁 repetir; avança sozinha ao fim da faixa.
- **Transmissão:** em campanha, o mestre transmite em tempo real (broadcast do Realtime; nada vai para o banco). Desmarque **📡 Transmitir** em ⚙️ Mesa para ouvir de **prévia**. Quem entra depois recebe o estado atual. O jogador precisa ter a campanha aberta (como no chat). Se o navegador bloquear o som, aparece “Toque aqui para liberar o som”.
- **Jogadores:** volumes (geral, **por música** e **por ambiência**) e mudo só no aparelho deles, e **💡 Sugerir faixa** (o mestre aceita ou dispensa em ⚙️ Mesa).
- **Biblioteca:** fica no navegador do mestre; **Exportar/Importar** e **📥 Em massa** (`Nome | link | tags`). Arquivos do computador não são compartilhados (use links).
- **Expiração (opcional):** com o Supabase Storage, músicas enviadas do PC podem ser apagadas sozinhas após 7 dias, no servidor — rode `supabase/jukebox-limpeza.sql` (passo a passo em `supabase/COMO-CONFIGURAR.md`). O site tira da biblioteca as faixas expiradas.
- Não precisa de SQL. Inspirado no módulo *Narrator’s Jukebox* do Foundry; o código é próprio.

## 🏰 Campanhas online (opcional — `js/nuvem.js`, `css/nuvem.css`, `js/config-nuvem.js`, `supabase/`)
- **Aba 🏰 Campanhas:** o mestre cria campanhas e convida jogadores por código; fichas de PCs e NPCs ficam online, com salvamento automático e atualização em tempo real.
- **Permissões:** gerais da campanha (ver/editar PCs e NPCs) + exceções individuais por ficha e por jogador (Padrão / Ver / Ver e editar / Bloqueado). Jogador sempre edita a própria ficha; só o mestre mexe em permissões, dono e tipo (PC/NPC). Tudo é aplicado no servidor (RLS).
- **Configuração:** `supabase/COMO-CONFIGURAR.md` (≈15 min, Supabase gratuito). Sem configurar, o site funciona offline como sempre.
- Fichas de campanha não vão para o `localStorage` nem para o “Exportar todas”; “⬇ Copiar para minhas fichas” gera uma cópia local.
- Arquivos existentes ajustados: `index.html` (aba, scripts), `js/fichas/base.js` (`NVMETA`, `saveNow`), `js/fichas/pastas.js` e `js/fichas/render.js` (só fichas locais na lateral), `js/fichas/acoes.js`, `js/mercado.js`, `js/init.js`.

## 🎲 Rolagens, RD e macros (`js/fichas/macros.js`, `css/macros.css`)
- **Atributos extras na perícia:** o botão **＋** ao lado do atributo de cada perícia deixa somar outros atributos ao total (ex.: Atletismo = For + Des). Aparece como **+N** quando ativo. Vale também para ataques que usam a perícia.
- **RD na ficha:** novo bloco em *Recursos* com RD base e campo livre para RD específicas. Efeitos com alvo **RD** (aba Efeitos) somam no total. No botão **Dano** de PV, marque **−RD** para descontar a RD automaticamente.
- **Vantagem/desvantagem:** barra *Rolagem de d20* (Normal/Vantagem/Desvantagem) nas abas Principal, Calculadoras e Macros; **Shift+clique** = vantagem, **Alt/Ctrl+clique** = desvantagem. Vale para atributos, perícias, ataques, calculadora de arma e macros. O modo escolhido fica salvo.
- **🎲 Macros (nova aba):** crie rolagens com nome, grupo, descrição e fórmula. Use `@` para puxar valores da ficha (`@for`, `@perc`, `@luta`, `@nivel`, `@cd`, `@rd`…) e `;` ou linhas para várias rolagens (`Ataque: 1d20+@luta ; Dano: 1d8+@for`). Cada macro pode forçar vantagem/desvantagem e ter margem de crítico própria. Há busca, exemplos prontos, duplicar, desfazer ao remover, exportar/importar e copiar de outra ficha. Ficam salvas na ficha (`f.macros`).
- **🪟 Janela de modificadores (`js/fichas/rolmod.js`, `css/rolmod.css`):** ao clicar num **atributo, perícia, ataque, dano ou dano crítico** da ficha (fora de macros/calculadoras), abre uma janelinha para escolher **vantagem/desvantagem só dessa rolagem**, somar **bônus/penalidade em número ou dado** (`+2`, `−1`, `+1d4`, `2+1d6`; há atalhos de clique), marcar **crítico** no dano e escrever uma **observação** que aparece no detalhe da rolagem (e no chat da mesa). Enter rola. Os dados extras do dano **não** multiplicam no crítico (só os da arma). O botão **🪟 Janela de modificadores** na barra *Rolagem de d20* liga/desliga (fica salvo); desligado, os cliques rolam direto como antes (Shift/Alt+clique continuam valendo).

## ⚙️ Automação (`js/fichas/automacao.js`)
- **Aba ⚙️ Automação:** dê efeitos a qualquer **poder, magia ou item** da ficha. Enquanto a fonte estiver ligada (armas/armaduras/escudos: equipados), os efeitos somam sozinhos em PV, PM, atributos, Defesa, RD, deslocamento, perícias, ataque, dano, CD, resistências e carga.
- Valor é número ou **fórmula**: `@nivel`, `@meio`, `@treino`, `@for`…`@car` (atributos com base + racial + temp + bônus de efeitos de atributo), com `+ − * /` (ex.: `@nivel/2`, `@car*2`). Há modelos prontos em “＋ Efeito…”.
- O painel da direita mostra o **total por alvo** e de onde vem cada parte. Atalho **⚙️ Automação** nos cartões de poderes/magias e **⚙️** nos itens do inventário.
- Dados em `o.au` / `o.on` de cada poder, magia ou item (vão no Exportar/Importar). A aba 🧪 Efeitos continua para bônus temporários manuais.

## ⚙️ Automação — margem de ameaça, multiplicador, passos de dano, escopo e ativação (`js/fichas/automacao.js`)
- **Parceiros também têm automação:** botão **⚙️ Automação** em cada parceiro (aba 🐾). Na fórmula, `@pn` = nível do parceiro (1 a 3).
- **Novos alvos de arma** (aba ⚙️ Automação e aba 🧪 Efeitos):
  - **Margem de ameaça** — `+1` muda 19 para 18; valor negativo piora (19 → 20). Limite de 2 a 20.
  - **Multiplicador de crítico** — `+1` muda x2 para x3.
  - **Passos de dano** — `+1` muda 1d8 para 1d10, `+2` para 2d6… Tabela `PASSOS` no topo de `automacao.js` (1d2, 1d3, 1d4, 1d6, 1d8, 1d10, 2d6, 2d8, 3d6, 3d8, 4d6, 4d8, 6d6…; 1d12 conta na posição de 2d6). Ajuste ali se a sua mesa usar outra.
  - Valem também **Testes de ataque** e **Dano das armas**, agora com escopo.
- **Aplica-se a** (cada efeito de arma): **todas as armas (geral)**, só corpo a corpo (Luta), só à distância (Pontaria), **só armas naturais** (as criadas em **+ Arma natural**; o Desarmado não conta), **só esta arma** (quando o efeito está na própria arma), **só Desarmado** ou **uma arma específica** do inventário. Efeitos antigos continuam valendo para todas as armas.
- **Ativo quando** (cada efeito de um item): **Passivo** (sempre, até na mochila) ou **Só empunhada / vestida / em uso**. Padrão: armas, armaduras e escudos → só equipados; demais itens → passivo (como era antes).
- **Qualquer item pode ser equipado:** o botão ⚔️ / 🛡️ / 💍 do inventário aparece em todos os itens (anéis, amuletos, botas…). Só armadura e escudo são exclusivos entre si.
- Na ficha, a aba Principal mostra em cada ataque o que a automação alterou (`⚙️ ameaça 19→18 · dano 1d8→1d10`) e a aba ⚙️ Automação tem o quadro **Armas com a automação aplicada**. A calculadora de armas já usa os valores finais.

## 🧬 Escolhas das raças modulares (Mitos de Arton)
- Amálgamo, Soberano, Vanir e Volün agora têm o mesmo botão **Escolher** das classes. Ao definir a **Raça** da ficha, aparece o aviso (acima das abas e na aba 💠 Poderes) com cada passo que pede uma escolha:
  - **Amálgamo:** Origem (1), Tamanho (1) e Enxertos da Magia e da Ciência (3).
  - **Soberano:** Função de Criatura d'O Fim (1), Tamanho (1) e Dons do Fim (2).
  - **Vanir:** Natureza (1), Tamanho (1) e Presentes das Três Deusas (2).
  - **Volün:** Formato (1), Tipo de esotérico (1, só se o formato for Esotérico) e Dons da Alma (3; os 6 dons esotéricos só aparecem para o volün esotérico).
- A escolha entra como poder da ficha. Trocar a raça tira as escolhas da raça antiga; remover o formato Esotérico leva junto o tipo e os dons esotéricos (o **Desfazer** devolve tudo). Os passos que são só números (+1 em atributos do Amálgamo, Especializações do Vanir etc.) continuam a cargo do jogador, e as **Limitações** (todas obrigatórias) seguem como poderes da raça que você adiciona pelo Compêndio.
- No 📚 Compêndio, o cartão da raça traz “Escolhas da raça” com as regras de cada passo.

## 🗑 Remover escolhas de classe e de raça depois de feitas
- Cada escolha feita no cartão **Escolhas de classe e raça** (aba 💠 Poderes) ganhou um **✕**. Ao remover, o botão **Escolher** volta e o aviso de **Desfazer** aparece.
- Remover uma escolha da qual outras dependem (ex.: o caminho “Feiticeiro” e a linhagem) leva as dependentes junto; o aviso informa quantas e o Desfazer devolve tudo.

## 🎁 Entregar itens para outros jogadores (`js/entregas.js`, `css/entregas.css`, `supabase/entregas.sql`)
- No inventário, o botão **🎁** de cada item abre “Entregar”: escolha o jogador (ou o mestre) da campanha, a quantidade e um recado. O item sai da sua ficha e fica “em trânsito”.
- O destinatário é **avisado na hora** (aviso na tela, botão **🎁** flutuante e ponto na aba 🏰 Campanhas — em qualquer aba do site). Na caixa de entregas ele **escolhe para qual ficha** vai o item (suas fichas na campanha, outras que possa editar ou fichas locais) e confirma, ou **recusa**.
- Recusada ou cancelada: o item volta para quem entregou, em **“Receber de volta…”** (ficha de origem já vem escolhida). Os efeitos de automação do item vão junto.
- **Precisa rodar `supabase/entregas.sql`** (ou o `schema.sql` de novo) no seu Supabase: veja `supabase/COMO-CONFIGURAR.md`, passo 6. Sem isso o resto do site funciona normalmente.

## 🙏 Deuses menores e devoções múltiplas (`js/data/deuses-menores.js`)
- **60 deuses menores** do *Guia de Deuses Menores* entram no catálogo com seus **poderes concedidos** (tipo “Poderes concedidos”, origem = nome do deus). Aparecem no catálogo da ficha e no Compêndio (novo livro **Deuses Menores** no filtro).
- **Campo Divindade da ficha:** agora é uma lista com **Panteão** (sem deus específico), **Deuses maiores**, **Deuses menores** e “✎ Outra (digitar)…”. O botão **＋** no canto adiciona outra devoção; **✕** remove. Fichas antigas continuam valendo (os nomes ficam em `f.div`, separados por vírgula).
- A lista usada pela ficha está em `window.DEUSES_LISTA`, no mesmo arquivo.

## 🔎 Poderes concedidos por deus e filtros com vários valores
- Os poderes concedidos do catálogo base agora usam o **nome do deus** no campo de origem (ex.: Allihanna, Lena, Thwor), conforme a Tabela 1-20 do livro, em vez do conceito (Natureza, Vida, Goblinóides…).
- Valores com mais de um item (ex.: "Lena, Thyatis", "Anão, Hobgoblin") são **separados nos filtros**: escolher Lena mostra também os poderes marcados "Lena, Thyatis"; vale para deuses e para raças (inclui "Suraggel (Aggelus)" em Suraggel e "Qareen da Luz" em Qareen).
- Código: `sToks` / `sTem` / `sOpcoes` em `js/fichas/base.js`; usados no catálogo da ficha (`js/fichas/render.js`) e no Compêndio (`js/compendio.js`). Dados em `js/data/catalogo.js`.

## 🐉 Bestiário de Arton (`js/data/bestiario.js`)
- **5 raças jogáveis** (Apêndice A): Elfo-do-Gelo, Lâmia, Manotauro, Salamandra e Vampiro, com bônus de atributo, tamanho (Lâmia e Manotauro: Grande) e **34 poderes raciais**. Os fixos entram sozinhos na ficha ao escolher a raça; os opcionais (**11 Bênçãos Vampíricas**, Alma da Fornalha e Dieta de Sangue) ficam para adicionar à mão.
- **26 parceiros:** 8 montarias, 5 parceiros especiais (Canifado, Golfinho, Grifilho, Lagarto-elétrico, Texugo), 4 engenhômatos, 6 aspectos de divindades (já entram como Veterano) e 3 vestígios feéricos (familiares). Novos subtipos nos filtros: *engenhômato* e *aspecto de divindade*.
- Livro **Bestiário de Arton** nos filtros do Compêndio (Poderes, Origens e Parceiros).
- Divergências do livro: Manotauro usa Sabedoria –2 (texto da raça, p. 113; a Tabela A-1 diz –1); Vampiro usa +1 em dois atributos (texto, p. 162; a tabela diz +2); Chacal é tratado como montaria Pequena (descrição, p. 47; a Tabela A-2 o chama de perseguidor). Nomes que colidiam com os do Jogo do Ano levam o sufixo da raça: Chifres (Manotauro), Medo de Altura (Manotauro), Presença Majestosa (Vampiro).

## 🔐 Login por usuário, e-mail e Discord (`js/nuvem.js`, `supabase/`)
- **Entrar:** campo único “Login ou e-mail” + senha, ou botão **Entrar com Discord**.
- **Criar conta:** nome, **login** (opcional), **e-mail** (opcional) e senha — informe pelo menos um. O login é conferido na hora (✓ disponível / ✗ em uso), por função do banco, e de novo ao salvar (índice único sem diferenciar maiúsculas).
- **👤 Conta** (aba Campanhas, logado): criar ou trocar o login mesmo em conta criada só com e-mail; adicionar e-mail depois a uma conta só com login (com confirmação por link); definir senha (útil para contas do Discord); vincular Discord.
- **Precisa de configuração no Supabase** (Discord, “Confirm email”, “Secure email change”, “manual linking”, rodar o `schema.sql` de novo): veja `supabase/COMO-CONFIGURAR.md`, passo 4.

## Estrutura
- `index.html` — página única, carrega os CSS e JS abaixo.
- `css/` — `base`, `navegacao-carrinho`, `fichas`, `modal`, `calc`, **`pastas`** (lateral de fichas) e **`compendio`** (aba de pesquisa).
- `js/data/` — `items.js` (loja), `catalogo.js` (poderes, magias, classes, raças, origens), **`parceiros.js`** (parceiros de Ameaças de Arton) e **`parceiros-jda.js`** (parceiros e regras do Jogo do Ano).
- `js/mercado.js` — loja, carrinho e navegação entre as abas.
- `js/fichas/` — `base`, `render`, `acoes`, `retrato`, `calc` e **`pastas.js`** (lateral com pastas).
- **`js/compendio.js`** — aba Compêndio.
- **`js/mitos.js`** — carrega/descarrega o pacote Mitos de Arton (cartão na aba Regras).
- **`js/entregas.js`** — entrega de itens entre jogadores (campanhas).
- `js/init.js` — inicialização (a ordem dos scripts no `index.html` importa).

## Novidades desta versão
- **Novo nome:** *Guia de Arton para Multiversos* (antes Mercado de Arton). As fichas e o carrinho já salvos continuam funcionando.
- **Fichas na lateral:** lista fixa à esquerda, com **pastas e subpastas**.
  - Arraste uma ficha para uma pasta, para outra posição da lista ou para a faixa “Solte aqui para tirar da pasta”.
  - Arraste pastas para dentro de outras pastas (o topo da pasta coloca antes dela; não deixa criar ciclos).
  - Sem mouse (celular): o botão **⇄** de cada ficha e o **⋯** de cada pasta abrem o menu “Mover para…”, renomear, excluir.
  - **＋** na pasta cria uma ficha já dentro dela. Excluir uma pasta não apaga nada: o conteúdo sobe um nível.
  - Campo “Filtrar fichas…” e botão **«** para recolher a lateral. Exportar/Importar “Todas” leva as pastas junto.
  - No carrinho, a ficha compradora aparece com o caminho da pasta.
- **Aba 📚 Compêndio** (ao lado de Mercado): pesquisa e filtros em **poderes, magias, classes, raças e origens**.
  - Busca por nome ou também pela descrição (ignora acentos, vários termos, realce dos termos).
  - Poderes: tipo, classe/origem/divindade, execução, custo, livro. Magias: círculo, espécie, escola, execução, alcance, duração, livro, PM máximo, “causa dano”, “tem aprimoramentos”. Classes: base/variante, PV, PM. Raças: bônus/penalidade de atributo.
  - Atalhos entre as seções (ex.: da classe para as habilidades dela) e botão **＋ Adicionar à ficha ativa**.
  - Atalho de teclado `/` foca a busca (Mercado e Compêndio).

## Parceiros de *Ameaças de Arton* (`js/data/parceiros.js`, `js/fichas/parceiros.js`, `css/parceiros.css`)
- **69 entradas** (Apêndice A, Tabela A-2, e as fichas das criaturas): montarias, parceiros especiais (adepto, ajudante, assassino, combatente, companheiro animal, fortão, guardião, perseguidor, vigilante), familiares e bestas de carga, cada um com os benefícios de **Iniciante, Veterano e Mestre**, o efeito como familiar (quando houver), observações e página do livro.
- **Compêndio → 🐾 Parceiros:** busca por nome ou efeito; filtros por tipo, subtipo especial e tamanho de montaria; ordenação por nome, tipo ou página; **＋ Adicionar à ficha ativa** e **Copiar texto**.
- **Ficha → aba 🐾 Parceiros:** agrupa por tipo; cada parceiro tem seletor de nível (destaca os benefícios ativos), apelido, anotações e **Remover**. Botões **＋ Do catálogo** (janela com busca e filtros) e **＋ Personalizado** (parceiro criado à mão). Salvo na ficha (`f.parc`), então vai junto no Exportar/Importar e nas fichas antigas aparece vazio.
- Observações: o platan aparece como Médio na Tabela A-2 e como Grande na ficha (p. 322); o app usa Grande e registra a nota. Mamute usa os benefícios do elefante; elementais do veneno médio e grande usam os do pequeno (como no livro).

## Parceiros do *Tormenta20 Jogo do Ano* (cap. 6, pp. 260–262 — `js/data/parceiros-jda.js`)
- **12 tipos de parceiro especial** com Iniciante/Veterano/Mestre: Adepto, Ajudante, Assassino, Atirador, Combatente, Destruidor, Fortão, Guardião, Magivocador, Médico, Perseguidor e Vigilante. Entram no catálogo como "Nome (tipo de parceiro)" e ganharam os subtipos atirador, destruidor, magivocador e médico nos filtros.
- **6 montarias:** Cavalo (e pôneis), Cão de caça, Lobo-das-cavernas (e lobos comuns), Grifo, Gorlogg e Trobo. Gorlogg e Trobo levam "(Jogo do Ano)" no nome para não se confundir com as versões de Ameaças de Arton.
- **Painel 📖 Regras de parceiros** (recolhível) na aba Parceiros da ficha e no topo do Compêndio → Parceiros: uso, regras gerais, montarias e combate montado, e a variante Parceiros Vulneráveis.
- A ficha mostra **N/limite** de parceiros pelo nível total (1 até o 4º, 2 do 5º ao 16º, 3 do 17º em diante); fica laranja se passar, mas não bloqueia nada.
- Compêndio → Parceiros: novo filtro de **livro** (Jogo do Ano / Ameaças de Arton).

## Conteúdo de *Heróis de Arton* (cap. 1) incluído no catálogo

- **Raças novas:** Duende, Eiradaan, Galokk, Meio-Elfo e Sátiro (bônus de atributo, habilidades como poderes raciais, resumo na ficha; o Galokk aplica tamanho Grande).
- **Classes:** Treinador (com melhor amigo, truques e mascotes) e 14 classes variantes — Alquimista, Atleta, Burguês, Duelista, Ermitão, Inovador, Machado de Pedra, Magimarcialista, Necromante, Santo, Seteiro, Usurpador, Vassalo e Ventanista. Aparecem no seletor como “Variante (Classe base)”; as habilidades ficam em *Poderes → Do catálogo → Habilidades de classe*.
- **Origens novas (30):** lista de sugestões no campo Origem da ficha, com benefício e itens; cada uma também existe como poder de origem.
- **Correções:** Introdução Calorosa, Lobo do Mar, Lorotas da Terra e do Mar, Onda de Sangue e Passo das Ondas (estavam fundidos/embaralhados), além de ~20 poderes que traziam texto de tabelas e rodapés misturado.
- `render.js` e `acoes.js` ganharam os detalhes de raça/origem na ficha; `catalogo.js` ganhou os campos `ori`, `v` (classe base) e `d`/`tam` nas raças.

## Conteúdo de *Deuses de Arton* (cap. 1, pp. 36–41 — `js/data/deuses.js`)
- **Suraggel variantes:** as 22 *Heranças* planares (Al-Gazara, Arbória, Chacina, Deathok, Drashantyr, Kundali, Magika, Nivenciuén, Odisseia, Ordine, Pelágia, Pyra, Ramknal, Serena, Skerry, Solaris, Sombria, Sora, Terápolis, Venomia, Vitalia e Werra) entram como poderes raciais de **Suraggel**, ao lado de Luz Sagrada e Sombras Profanas, que elas substituem.
- **Classe Frade:** PV 12 (+3/nível), 6 PM/nível, 4 perícias à escolha, sem proficiências. Habilidades de classe (Devoto Fiel, Erudição, Magias, Versiculário, Poder de Frade, Sacrários, Dádiva da Fé com Proteção Sagrada e Cólera Divina, Solo Santificado) e os **29 poderes de frade**, incluindo os 9 sacrários. Aparece no seletor de classes, e as habilidades ficam em *Poderes → Do catálogo*.
- Nomes com sufixo “(Frade)” (Devoto Fiel e Magias) evitam confusão com as habilidades do Clérigo. As regras de Sacrários e a nota sobre Dom da Ressurreição estão dentro das habilidades correspondentes.
- Os **poderes concedidos** de *Deuses de Arton* (pp. 42–47) já estavam no catálogo.
- Carregado depois de `atlas.js` e antes de `ordem.js`, para entrar na ordem alfabética.

## Origens regionais do *Atlas de Arton* (`js/data/atlas.js`)
- **66 origens** do apêndice “Origens Regionais” (pp. 470–479): benefício, itens, texto de ambientação e região, mais os quadros laterais (Alikunhá, Personagens Puristas, Encontrando-se Consigo Mesmo, Por um Punhado de Tibares e Tatuagem Mística) junto das origens a que se referem.
- Carregado depois de `catalogo.js`; acrescenta em `CATALOGO.ori` (sem duplicar nomes). *Amazona de Hippion* vale para Deheon **e** Namalkah.
- Compêndio → Origens: novos filtros **Região** e **Livro**, ordenação por região, busca também pela região, selo de fonte “Atlas de Arton p. N”.
- Ficha: as origens aparecem na lista do campo Origem e o resumo mostra a região e o quadro lateral, quando houver.
- Regras do apêndice: no lugar da origem comum, para nativos ou quem passou os anos formativos na região; se o benefício der treinamento em perícia que você já tem, escolha outra perícia de classe.

## Ajustes de ficha (retrato, armaduras e calculadoras)
- **Armadura sem proficiência:** a penalidade vale para *todas* as perícias e ataques; com proficiência, só para as marcadas “pda”. Proficiências (leves/pesadas/escudos) ficam no card de Defesa e na Biografia.
- **Aparência 1:1** acima das perícias: link, arquivo do computador, arrastar ou Ctrl+V.
- **Aba 🧮 Calculadoras:** dano de arma e magia + gasto de PM. Arquivos novos: `js/fichas/calc.js`, `js/fichas/retrato.js`, `css/calc.css`.

## Conteúdo de *Ameaças de Arton* incluído (`js/data/ameacas.js`)
Arquivo carregado depois de `items.js` e `catalogo.js`; acrescenta ao catálogo sem mexer nos arquivos grandes.
- **Raças jogáveis (39 entradas; o Mashin agora é chassi do Golem):** Meio-Orc, Orc, Tabrachi, Trog Anão, Ogro, Bugbear, Hobgoblin, Centauro, Gnoll, Kaijin, Kappa, Nezumi, Minauro, Kobolds, Harpia, Ceratops, Pteros, Velocis, Voracis, Yidishan, Elfo-do-Mar, Nagah (macho/fêmea), Finntroll, Tengu, Kallyanach, Soterrado e as 12 heranças de Moreau (Coruja, Hiena, Raposa, Serpente, Búfalo, Coelho, Crocodilo, Gato, Leão, Lobo, Morcego, Urso).
- **Poderes raciais** de cada uma (inclui talentos do bando kobold, bênçãos kallyanach e maravilhas mecânicas mashin) e os **golens despertos** (chassis, fontes de energia, tamanho) como poderes raciais do Golem.
- **Poderes de montaria:** Adestrar Montaria, Combate Montado, Dois Como Um, Resistência Montada.
- **Magias:** Açoite Flamejante, Dardo Gélido, Invocar Fagulha Elemental, Jato Corrosivo, Katana Celestial, Momento de Tormenta, Transformação em Dragão + novos aprimoramentos de Conjurar Mortos-vivos.
- **Loja:** simbiontes de Aharadak (5), melhorias Multifuncional e Penetrante, materiais raros (Couraça de Kaiju, Couro de Bulette, Cristal de Sol, Pena de Kraken, Quitina Razza), recursos naturais (7) e Lancinante revisado. (Armas, armaduras, alquímicos, itens mágicos e artefatos do Bazar já estavam na loja.)
- Compêndio: novo filtro de livro “Ameaças de Arton”.

## ⚖️ Regras opcionais de *Heróis de Arton* (cap. 4, pp. 280–328 — `js/regras.js`, `css/regras.css`)
- **Aba ⚖️ Regras (topo do site):** interruptores para as 31 regras opcionais, cada uma com página e resumo da mecânica; **presets “Estilos de Jogo”** do livro (Tática, Épica, Velha Guarda) e “Desligar tudo”; seletor de **geração de atributos** (Heroica, Clássica, Épica, Valkaria, Khalmyr, Nimb, 5/10/15 pontos). Fica salvo no navegador (`arton_regras_v1`) e vale para todas as fichas. Desligar uma regra-mãe desliga as sub-opções.
- **Ferramentas que aparecem quando a regra está ligada:** rolador de **Efeitos Críticos** (Tabela 4-4 completa, com severidade cumulativa), rastreador de **Masmorra** (dado de encontro por barulho, segmentos de cena, acampamento), roladores de **Domínio** (impostos por nível e evento 1d%) e tabela de **Culinária** (25 pratos, com filtro).
- **Aba ⚖️ Regras da ficha:** Idade (faixa, ajuste por raça, complicações de idade, níveis extras), Complicação (gerais e de classe, †, Superação), Objetivo heroico, Papel no grupo, Raças Abertas (distribui os modificadores raciais), Lesões / Ferimentos permanentes, **teste de morte** (Morte Alternativa), **Desafiar a morte** e rolagem de fim de vida (Morte por Velhice).
- **Aplicado automaticamente nos números da ficha** (via `rxEfeitos` em `efSoma`): atributos, Defesa, resistências, perícias, PV/PM (inclusive “por nível”), Defesa Épica, penalidade de lesões, tamanho Menor de criança, Armas Leves e Ágeis (Destreza no ataque/dano) e o contador de pontos (5/10/15). O quadro “Efeitos automáticos” mostra tudo o que está sendo somado.
- **Só descritivas (sem automação):** regras de mesa de combate (ações rápidas, ataques de oportunidade, posicionamento, cobertura, RD combinada, saque rápido, movimento intercalado, lancinante, escalar criaturas, mirados) e efeitos de condição das complicações; a **tabela de Falhas Críticas (d100, p. 302) não está embutida**.
- **Conferir:** a conversão de rolagem em modificador (`rxConv`, no topo de `regras.js`) segue os exemplos do livro (8 → −1, 10 → 0, 14 → 2, 18 → 4); compare com a tabela de Tormenta20 p. 17 e ajuste se precisar.

## Layout da aba Fichas e celular (`css/responsivo.css`)
- Cabeçalho do site mais compacto na aba Fichas; cabeçalho da ficha em grade (nome + nível lado a lado).
- Abas da ficha ficam fixas no topo ao rolar; no desktop quebram em duas linhas (nada fica escondido), no celular rolam na horizontal e a aba ativa é centralizada.
- O layout responde à largura real da área da ficha (container queries), com ou sem a lateral aberta.
- Celular: a lista de fichas vira uma gaveta (botão “☰ Fichas · nome”), fecha tocando fora ou com Esc; campos com 16px (sem zoom no iOS) e alvos de toque maiores.

## Temas (`css/temas.css`, `js/temas.js`)
- Botão **🎨 Temas** no topo: 40 paletas — as 20 originais (Neon, Cyberpunk, Synthwave, Terminal, Arcade, Medieval, Steampunk, Floresta Élfica, Arcano, Realeza, Sakura, Maré, Gelo, Deserto, Pântano, Brasa, Ferro, Carmesim (antigo Tenebra), Leitura e Alto contraste) mais 20 novas: Pergaminho, Taverna, Castelo, Cruzado, Grimório, Nórdico, Egito Antigo, Roma Imperial, Edo, Sépia, Jornal, Dragão Ancestral, Noir, Minimalista, Moderno, Menta, Retrô 70, Vaporwave, Cosmos e Olimpo, cada uma com versão **escura e clara** (todas com contraste de texto ≥ 5:1).
- Modo: Escuro / Claro / Automático (segue o sistema). O botão **◐ Modo** alterna rapidamente.
- A escolha fica salva no navegador (`arton_skin`, `arton_mode`) e é aplicada antes de pintar a página.
- Para criar outro tema, copie um bloco `[data-skin=..]` em `temas.css`, registre o nome em `SKINS` (`temas.js`).
- **Fundos e personalidade (`css/fundos.css`, arquivo gerado):** cada tema tem fundo próprio feito de gradientes + padrões SVG pintados com as cores do tema (engrenagens, flocos de neve, pétalas, runas, hieróglifos, chuva de código, estrelas, colunas gregas etc.), muitos com animação suave (neve, brasas, chuva, estrelas, nuvens, tochas piscando). Também têm enfeite no cabeçalho, símbolo no marcador, título com estilo próprio (metal dourado, listras retrô, tinta de jornal..) e moldura dos cartões. As animações podem ser ligadas/desligadas em 🎨 Temas → *Animações do fundo* (salvo em `arton_anim`) e funcionam mesmo com "reduzir movimento" ligado no sistema (que continua desligando as animações da interface). O seletor 🎨 mostra a prévia do fundo de cada tema. Alto contraste fica sem fundo, de propósito.

## Ordem alfabética (`js/ordem.js`)
- Tudo em A–Z (ignora acentos e maiúsculas; números em ordem natural): catálogo de poderes, magias, classes, raças, origens e parceiros já nasce ordenado, então listas suspensas, catálogos da ficha e sugestões herdam a ordem.
- **Compêndio:** a ordem padrão é **por categoria (A–Z)** com cabeçalhos — poderes por tipo, magias por círculo, classes (base/variantes), parceiros por tipo. A opção **Geral (A–Z)** mostra tudo numa lista só.
- **Mercado:** padrão **Por categoria (A–Z)** com cabeçalho de cada categoria; **Geral (A–Z)** lista tudo junto. Os filtros (grupo, categoria, livro) continuam valendo e mantêm a ordem.
- **Ficha:** perícias (inclusive as personalizadas) e inventário em ordem alfabética dentro de cada grupo.

## ⟳ Habilidades automáticas (ficha)
- Ao **escolher a raça**, a ficha recebe as habilidades da raça (poderes raciais fixos). Poderes opcionais (Heróis de Arton, Mitos) e as escolhas de raças modulares (“Presente: …”, “Natureza: …”) não entram sozinhos: elas aparecem como **Escolher** (veja “Escolhas das raças modulares”).
- Ao **escolher a classe ou subir/descer de nível**, a ficha recebe as habilidades de classe cujo nível já foi alcançado (nível lido da tabela de níveis nas classes do Mitos e, nas demais, do texto “No Xº nível” da descrição; sem indicação = 1º nível). Poderes de classe escolhidos (ex.: “Poder de Guerreiro”) continuam manuais.
- Itens automáticos levam a marca `auto`; se a raça mudar ou o nível baixar, eles saem. O que você adicionou à mão nunca é removido, e o que você apagar de um item automático não volta sozinho.
- Botão **⟳ Sincronizar** (card “Poderes e habilidades”) refaz o cálculo em fichas antigas. Para desligar: aba Ficha → Ajustes → “Habilidades automáticas de raça e classe”.
- Limite: classes variantes recebem só as habilidades listadas para a variante (as “como o X básico” aparecem como linha de referência).

## ✎ Editar e remover itens da ficha
- **Poderes e magias:** cada linha agora tem **✎ Editar** (nome, custo, execução, descrição; nas magias também espécie, círculo, alcance, alvo, duração, resistência e dano) e **🗑 Remover da ficha**.
- Remover poderes/magias mostra o aviso **Desfazer** por 5 segundos. Um poder automático removido não volta no próximo sincronizar (use ⟳ Sincronizar para restaurar).
- Itens do inventário já tinham ✎ editar e 🗑 remover (com desfazer).

## Chat da mesa e crítico automático
- **Chat (💬 Mesa):** digite `2d6+3`, `d20 vant`, `4d6k3`, `3d6!`, `10d10>=8`, `3x 1d20+5`, `Ataque: 1d20+@luta ; Dano: 1d8+@for`… (estilo Rollem/Dice Maiden). `/ajuda` lista tudo; `/def atq = …` cria atalhos; `/m Nome` roda uma macro da ficha; `/gm …` rola só para o mestre.
- **Crítico automático:** `ca19` (margem de ameaça) e `x3` (multiplicador) no chat, ou os campos **Margem de ameaça** e **Multiplicador de crítico** de cada macro da ficha. Se o d20 do ataque ≥ margem, as rolagens de dano seguintes (sem d20, rótulo vazio ou com “dano”) multiplicam a quantidade de dados; bônus fixos e rolagens com outro rótulo não mudam.
- Rolagens da ficha também aparecem no chat; em campanha vão para a mesa conforme o seletor (precisa de `supabase/mesa-rolagens.sql`).


## 🗂️ Abas da ficha arrastáveis (`js/fichas/abas.js`, `css/abas.css`)
- Arraste as abas (Principal, Inventário, Poderes, Magias…) para deixá-las na ordem que quiser. Mouse: clique e arraste. Celular: segure a aba ~0,35 s e arraste. Teclado: foque a aba e use **Alt + ← / →**.
- A ordem vale para todas as suas fichas e fica no navegador (`arton_abas_v1`). O botão **↺** (no fim da barra e em Ajustes) volta à ordem padrão. Funciona também em ficha de campanha somente leitura.
- A lista padrão é `ABAS` em `js/fichas/render.js`; abas novas entram no fim.

## 📁 Pastas nas fichas de campanha (`js/camp-pastas.js`, `css/camp-pastas.css`)
- Na aba 🏰 Campanhas, cada seção (**Meus personagens**, **Personagens dos jogadores**, **NPCs**) ganhou **📁 Pasta**: subpastas, arrastar e soltar, **⇄** (mover por menu, bom para celular), renomear, excluir (o conteúdo sobe um nível), **＋** para criar ficha já dentro da pasta e filtro por nome.
- É a **sua** organização: fica salva no navegador, por campanha (`arton_camp_pastas_v1`), e não muda nada para os outros. Não exige mudanças no Supabase.

## 🔗 Sincronizar ficha local ⇄ ficha de campanha (`js/vinculo.js`)
- **Como vincular:** (1) ao **Enviar ficha local** para a campanha, deixe marcado “Manter sincronizadas”; (2) numa ficha de campanha aberta, botão **🔗 Sincronizar com ficha local** → criar uma cópia local sincronizada, ou vincular a uma ficha local existente escolhendo qual lado vale na partida.
- **O que acontece:** mudou só um lado → o outro é atualizado (local → campanha ~1,5 s depois de salvar; campanha → local em tempo real, a cada 45 s, ao voltar à aba e ao reconectar). Mudaram os dois → **conflito**: você escolhe a versão que vale (nada é sobrescrito antes). Sem permissão de edição na campanha, só desce da campanha; se a local também mudou, dá para manter a local e desvincular.
- O vínculo fica na ficha local (`f.vinc`); a barra no topo mostra a situação e permite ↻ sincronizar, abrir na campanha e desvincular; a lateral mostra 🔗 (⚠️ se houver problema). Duplicar e importar fichas não herdam o vínculo. Id e pasta nunca são sincronizados.

## ✨ Melhorias de itens (`js/fichas/melhorias.js`)
- Botão **✨** em cada item do inventário: lista só as melhorias que servem ao item (arma, armadura, escudo, esotérico, vestuário…), com pré-requisitos (Atroz←Cruel, Pungente←Certeira, Sob Medida←Ajustada…), exclusões (Reforçada×Delicada, Maciça×Precisa) e limite de 4. Há opção para mostrar também as que não se aplicam.
- Ao aplicar, a **automação é ligada sozinha** no item (efeitos “só equipado”, escopo “só esta arma” nas de arma) e saem junto ao desmarcar: Certeira/Pungente (ataque), Cruel/Atroz (dano), Precisa (ameaça), Maciça (multiplicador), Selada (resistências), Vigilante (Defesa), Poderoso (CD), Banhado a Ouro/Cravejado/Macabro (perícias), Aprimorado (perícia à escolha). Reforçada, Ajustada, Sob Medida e Discreto ajustam Defesa/penalidade/espaços do item (desfeitos ao remover).
- **Material Especial** pede o material (preço somado); Adamante, Mitral e Gelo eterno também geram efeitos.
- Preço = base + Tabela 3-7 (T$ 300 / 3.000 / 9.000 / 18.000) + material. Com várias unidades, a melhoria vai para uma só. As demais (Harmonizada, Injeção, Mira Telescópica etc.) ficam como descrição. Valores editáveis na aba ⚙️ Automação.

## 🎲 Macros — multiplicador de crítico por rolagem (`js/fichas/macros.js`)
- Escreva **xN** no fim de uma rolagem para ela ter o próprio multiplicador de crítico: `1d20+11 ; 3d6 x3 ; 1d6` → no crítico só o `3d6` vira 9d6; o `1d6` não muda. Cada rolagem pode ter um x diferente (`2d8 x4 ; 1d6 x2`) ou nenhum. Funciona com rótulos (`Dano: 3d6 x3`) e vale para qualquer macro.
- A margem de ameaça continua sendo a da macro (d20 ≥ margem). Se **nenhuma** rolagem tiver x, vale o comportamento antigo: o multiplicador padrão da macro nas rolagens de dano.
- **Chat da Mesa (`js/dados.js`)**: o mesmo vale ao digitar no chat e nos `/m macro` e `/def`: `d20+11 ; 3d6 x3 ; 1d6` → no crítico só o `3d6` multiplica. Em rolagem **com d20**, `x3` continua sendo o multiplicador padrão da linha (`1d20+5 ca19 x3 ; dano: 1d8`).

## 🔮 Encantos de itens (`js/fichas/encantos.js`)
- Botão **🔮** em armas, armaduras e escudos do inventário: lista os encantos mágicos que servem ao item (28 de arma, 25 de armadura/escudo, mais o Lancinante revisado opcional), com pré-requisitos (Magnífica←Formidável, Guardião←Defensor, Lancinante revisado←Dilacerante), “conta como dois encantos” e limite de **3**. Preço +T$ 18.000 / 36.000 / 72.000 e CD de Ofício +10 / +15 / +20 (Tabela 8-7), somados ao preço base e às melhorias (o item pode ter os dois).
- **Automação ligada sozinha:** Formidável (+2 ataque e dano), Magnífica (+4 no total), Ameaçadora (dobra a margem de ameaça da arma), Defensora/Defensor (+2 Defesa), Guardião (+4 no total), Invulnerável (RD 5 armadura / 2 escudo), Protetor (+2 resistências), Acrobático e Sombrio (+5 na perícia). Saem junto ao desmarcar.
- Os demais (dano extra de elemento, custo em PM, condições, resistências a energia) ficam como descrição. Magnífica e Guardião valem o **total** do encanto (não somam por cima do pré-requisito).

## 🧮 Calculadoras de teste (`js/fichas/calc.js`, `css/calc.css`)
- **Qualquer arma ou magia, mesmo fora da ficha:** o seletor de arma lista as empunhadas, as da mochila e **todas as armas do catálogo** (simples, marciais, exóticas, de fogo); o de magia lista as da ficha e **todo o catálogo** (com filtro por nome). A arma de teste usa atributos, perícias, efeitos e automação da ficha como se estivesse empunhada. **＋ Aprender na ficha** (magia) e **🎒 Adicionar ao inventário** (arma) levam o item de verdade.
- **✨ Melhorias, 🔮 encantos e material especial** testados numa cópia da arma (mesmas regras das janelas do inventário: limites, pré-requisitos, exclusões). Os efeitos ⚙️ entram no cálculo e o preço aparece. **💾 Aplicar na arma da ficha** grava; **↶ Desfazer testes** volta ao original.
- **🧪 Simular nível e atributos:** muda nível e soma valores aos atributos só no cálculo (vale para arma e magia); a ficha não é alterada.
- **🎲 Rolar vários d20 no ataque (calculadora de arma):** no cartão *Alvo e rodada*, o seletor oferece *Pegar o melhor · Pegar o pior · Descartar o menor · Descartar o maior* e a quantidade (2 a 10), igual à janela de modificadores. Vale para o botão **⚔️ Atacar** (o log mostra, por exemplo, `3d20kh1+7`) e para a **chance de acerto/crítico**: melhor/pior de N é calculado exato; descartar com 3+ dados soma os que ficam e a chance aparece como aproximada (`≈`, simulação com semente fixa). Com vários d20 o crítico usa o maior dado mantido e o 20/1 automático só vale quando sobra um dado. Tem prioridade sobre vantagem/desvantagem. Estado novo em `f.calc.w`: `pool` e `pn` (fichas antigas funcionam sem migração).
- **Novos modificadores de arma:** passo de dano, margem de ameaça e multiplicador de crítico; **vantagem/desvantagem** passa a entrar na chance de acerto e de crítico.
- **Magia:** modificadores agora têm **CD** e **limite de PM** (cajado arcano, orbe, varinha, tomo, Poderoso, cálice…). Campo para **buscar qualquer poder do catálogo** e anotar o texto como modificador (preencha os números).
- **🎲 Macros e dados (terceira aba da calculadora):** digite uma rolagem e role na hora, sem salvar, usando o mesmo motor das macros (`mcRodar`/`mcRolar` em `js/fichas/macros.js`): `@variáveis` da ficha, `Rótulo:`, `;` para várias rolagens, vantagem/desvantagem e crítico automático (campos *Ameaça* e *Crít. ×*). Para **rolar vários dados e escolher**: `kh` (fica com os maiores), `kl` (menores), `dl` (descarta os menores), `dh` (descarta os maiores) — ex.: `3d20kh1+@luta`, `4d6dl1`. O quadro **🎯 Vários dados** monta isso por campos e há **atalhos** (melhor/pior de 2d20, 4d6 sem o menor, explode, rerrola, sucessos). A prévia mostra a fórmula resolvida e a **média/mín./máx. estimados** (simulação de 1.200 rolagens). **💾 Salvar como macro** abre o editor de macros já preenchido; ao lado ficam as **macros salvas** (rolar, editar, duplicar, apagar, criar, exemplos) e o cartão de rolagens. A fórmula digitada e os 8 últimos usos ficam salvos na ficha (`f.calc.mx`). O teste rápido **não gasta** custo (PM/PV/contadores); macros salvas com custo gastam normalmente.
- **Motor das macros ampliado:** além de `kh/kl/dh/dl`, as macros (e a macro rápida) agora aceitam `3d6!` (explode), `4d6r1` (rerrola 1), `10d10>=8` (conta sucessos), `d%`, `dF` e contas com `floor()/ceil()/round()/min()/max()/abs()` — o mesmo vocabulário do chat (`js/dados.js`).
- Estado novo em `f.calc` (`w.mel/enc/ini`, `sim`); fichas antigas são completadas sozinhas.

## 🛡️ PV/PM temporários no VTT e chat móvel (`js/vtt.js`, `js/chat.js`)
- **PV temp. e PM temp.** aparecem no **token** (barra ciano para PV e violeta para PM, com “+N”), na **mini-ficha** (aba Resumo, campos editáveis), no **painel do token** e na **iniciativa** (“PV 17/30 +5”). Sincronizam nos dois sentidos com a ficha (`f.pv.t`, `f.pm.t`), respeitam “ocultar PV/PM” do mestre e vão no token online sem precisar rodar SQL.
- **Dano** (botão 💥) gasta os temporários antes dos PV/PM. Em **Em → PV temp./PM temp.**, 💚 define os temporários (não se acumulam: vale o maior valor) e 💥 os reduz.
- **Chat 💬 Mesa em qualquer canto:** arraste o **cabeçalho** do chat (ou o botão **Mesa**) para onde quiser; **duplo clique no cabeçalho** troca de canto; o canto inferior direito **redimensiona**; **⌖** volta ao lugar original. Posição e tamanho ficam salvos neste navegador (`arton_chat_pos`, `arton_chat_btn`, `arton_chat_tam`). Funciona também no celular.

## 🎬 Cenas, pastas de cenas e mapas mesclados no VTT (`js/vtt.js`, `css/vtt.css`, `supabase/vtt.sql`)
- **Cenas:** painel → *🎬 Cenas*: **＋ Cena**, **＋ Pasta**, **arraste a cena para uma pasta** (ou para “Fora das pastas”), **⧉ Duplicar** (regras e mapas, sem tokens) e **🗑 Apagar** (apaga os tokens dela). Cada token pertence a uma cena. Em campanha o mestre pode abrir qualquer cena só para ele e usar **📢 Mostrar aos jogadores** para trocar a cena que todos veem.
- **Biblioteca de mapas:** toda imagem enviada (*📁 Do aparelho*, *🔗 Link* ou arrastando o arquivo direto no mapa) fica em *🖼️ Biblioteca de mapas*; organize as imagens em **pastas** (＋ Pasta, e arraste a imagem para a pasta ou para “Fora das pastas”). Para mesclar: arraste a imagem para o **mapa** (fica onde soltar) ou para o **nome de uma cena** em 🎬 Cenas — ela entra encostada à direita dos mapas que a cena já tem, mesmo sem abrir a cena.
- **Ferramenta 🧩 Mapas (M, só mestre):** arraste um mapa para mover e o quadradinho azul do canto para redimensionar (Shift encaixa em meio quadrado). No painel: largura/X/Y exatos, ▲▼ ordem, ⇋ espelhar, ↺ tamanho original, **🔒 travar** cada mapa ou **todos os mapas da cena**.
- **Tokens:** **⇋ Virar** (ou tecla F) espelha a imagem; o **quadradinho amarelo** no canto do token selecionado redimensiona (0,5 a 10 quadrados), ou digite em *Tamanho (q)*.
- **Migração automática:** o mapa antigo vira a “Cena 1” com o fundo como primeiro mapa. **Rode de novo `supabase/vtt.sql`** para aumentar o limite do registro de cenas (20 kB → 300 kB).
- **Onde fica:** cenas e mapas ficam em faixas no topo do VTT, no mesmo estilo da bandeja de fichas — botões **🎬 Cenas** e **🖼️ Mapas** na barra (só mestre) mostram/ocultam cada faixa, e **▴** recolhe a lista. A faixa de mapas mostra também os mapas da cena aberta (travar, ordem, largura/X/Y, espelhar). O painel lateral ficou só com token e regras de medida.
- **Pastas dentro de pastas:** nas faixas 🎬 Cenas e 🖼️ Mapas, o **＋** de cada pasta cria uma subpasta, e dá para **arrastar uma pasta para dentro de outra** (ou para “Sem pasta”, que a leva de volta à raiz). Clicar no nome da pasta (**▾/▸**) a minimiza/abre — o estado fica salvo neste navegador. Apagar uma pasta sobe o conteúdo e as subpastas um nível. O seletor de pasta da cena mostra a hierarquia.


---

## Economia de memória (js/economia.js + css/economia.css)

**Diagnóstico:** o heap de JavaScript é pequeno (~3–5 MB). O consumo vinha do **DOM**: o Mercado rolado até o fim chegava a ~16 mil elementos e o Compêndio de poderes a ~40 mil, e essas listas continuavam montadas mesmo com a aba escondida.

**O que foi feito**
- **Trocar de aba descarta a lista da aba que saiu** (Mercado e Compêndio). Ao voltar, ela é redesenhada a partir do estado salvo (busca, filtros, ordem, categoria). Fichas, campanhas e carrinho não são tocados.
- **`content-visibility:auto`** nos cartões (`.item`, `.cpi`): o navegador só monta layout/pintura do que está na tela.
- **Cache de imagens do VTT** limitado (acima de 50 mantém as 30 mais recentes) e esvaziado ao fechar a mesa.
- **Aba do navegador em segundo plano por 45 s** → soltura profunda (índices de busca do Compêndio, reconstruídos sob demanda).
- **Botão 🍃 Eco (cabeçalho):** modo econômico — remove as camadas fixas animadas dos fundos, animações, transições e desfoques, e libera memória. Fica salvo; aparelhos com ≤ 2 GB de RAM (informado pelo Chromium) começam com ele ligado. Independe do interruptor de animações da aba Temas.
- Cabeçalho no celular: o botão vira só o ícone e a fileira quebra linha (corrige também uma rolagem horizontal que já existia em 320–375 px).

**Console:** `ArtonEco.status()` · `ArtonEco.liberar()` · `ArtonEco.eco(true|false)`

## 🛡️ Escudo do Mestre (T20 Jogo do Ano, caps. 5 e 8) — `js/mestre.js`
No topo da aba **⚖️ Regras**: referência rápida recolhível (testes e CDs, ajuda, escolher 0/10/20, habilidades, alcance/duração, acúmulo de efeitos, combate, ações, manobras, morrendo, situações especiais, objetos), **rastreador de teste estendido** (3/5/7 sucessos, CD +2 cumulativa), **calculadora de XP** (vitória/empate/derrota, desafio irrelevante) e **gerador de tesouro por ND** (Tabelas 8-1 e 8-2 com faixas oficiais, +% e 2D; metade/dobro/nenhum; riquezas e itens mágicos avulsos; tesouro médio por cena). Os itens sorteados saem do catálogo do Compêndio.
- **Atualização:** gerador agora usa as Tabelas 8-3 a 8-15 com os pesos exatos (`js/data/tabelas-tesouro.js`: melhorias/encantos duplos, encantos só de escudo, material especial, itens específicos); **🃏 Baralho do Caos** (saque 1–4, Tolo, Curinga, troca por Jogatina); **💠 Joia da Alma** (teste diário com CD crescente); **💼 controle de riqueza** de cada ficha contra a Tabela 3-1; **➕ somar XP** às fichas marcadas; sorteios enviados ao **chat da mesa** (opcional); teste estendido e Joia salvos no navegador; referência ampliada (tipos de efeito/dano, áreas, itens mágicos, poções e pergaminhos, cobertura, surpresa, marcos, XP alternativo).

## Aba Ameaças
Fichas de Ameaças de Arton em js/data/ameacas-fichas.js (AMF), lógica em js/ameacas-aba.js e estilo em css/ameacas-aba.css.
- **Bestiário de Arton (`js/data/bestiario-fichas.js`, BAF):** 181 fichas (todas as do Apêndice B: Criaturas por ND), carregadas depois de AMF e somadas a ele. Cada ficha tem `lv` (livro); as de Ameaças recebem `lv:'Ameaças de Arton'` automaticamente.
  - ids 1001–1181 (não colidem com 1–429, então tokens antigos do VTT continuam apontando para a ficha certa).
  - `g` = entrada do sumário do Bestiário (ex.: Chacais, Engenhômatos, Legio Precita, O Reino dos Pesadelos); Ankhenaten fica em Lâmias, Saedius em Legio Precita, O Profano em Navios Fantasmas e Judara em O Reino dos Pesadelos.
  - `rl` (Solo/Lacaio/Especial) vem do ícone impresso na ficha (`rc:'livro'`), não de estimativa. `tg` guarda os ícones extras da linha de tipo: **Bando** (Alcateia de Chacais, Tempestade de Lagartos, Decúria Condenada) e **Enxame** (Enxame Taturana).
  - Na aba: filtro **Todos os livros**; o filtro de seção mostra só as seções do livro escolhido; selo **AA**/**BA** com a página; 📋 Copiar cita o livro certo. A janela 🐉 do VTT também ganhou o filtro de livro.


## Ameaças de Deuses de Arton
Aba 🐉 Ameaças: +56 criaturas do Cap. 4 (Ameaças Divinas) em `js/data/deuses-fichas.js` (ids 4001–4056, selo DA) e **+20 avatares do Cap. 3 (Deuses & Avatares)** no mesmo arquivo (ids 4057–4076, seção **Avatares**, selo DA com a página impressa 151–227): Aharadak, Allihanna, Arsenal, Azgher, Hyninn, Kallyadranoch, Khalmyr, Lena, Lin-Wu, Marah, Megalokk, Nimb, Oceano, Sszzaas, Tanna-Toh, Tenebra, Thwor, Thyatis, Valkaria e Wynna. Glórienn, Keenn, Ragnar, Tauron e Tilliann não têm avatar (deuses caídos). As armas e artefatos em quadro lateral (Rhumnam, Kaminari, Labareda etc.) entram no fim de cada ficha. Sem os Perigos Complexos.


## Novidades do VTT (estilo Foundry/Roll20)
Três módulos novos: `js/vtt-combate.js`, `js/vtt-visao.js`, `js/vtt-extras.js` (+ `css/vtt-combate.css`). Não precisa mudar nada no Supabase.

**Combate** (botão ⚔️ Combate e barra flutuante do token): 35 condições de T20 como ícones no token, com duração em rodadas (contam sozinhas ao passar o turno/rodada), lembrete de dano contínuo e PM de magias sustentadas; seleção múltipla (Shift+clique / Shift+arrastar laço), mover em grupo, alvo (T), áreas fixas no mapa (Enter ou menu "Fixar medida") com **dano em área** (rola, teste de resistência por alvo, metade/nada, aplica PV); Token+ (auras, elevação, direção ↻, luz, visão no escuro, travar); Ctrl+Z desfaz; `,` e `.` giram o token.
**Visão** (barra de ferramentas do mestre): paredes/portas/janelas, luzes, névoa de guerra (manual ou dinâmica), desenhos e textos, pins de nota, objetos (tiles), zonas de terreno difícil.
**Mesa** (botão 🧰 Mesa): mostrar handout aos jogadores, música por cena, exportar/importar cena ou mesa (JSON), importar UVTT (.dd2vtt/.uvtt), ver como jogador, dar item a um token (ou arrastar item sobre ele), dados 3D.

**Limites conhecidos:** régua com waypoints não implementada; só o mestre desenha; névoa não "lembra" área já explorada; névoa/paredes são visuais (os dados chegam ao cliente); condições não aplicam penalidades automáticas (ícone + resumo da regra, confira o livro); a cena inteira é um registro de ≤300 kB (aviso aos 285 kB).

## v99+ — Complicações personalizadas
Aba da ficha ⚖️ Regras → Complicação → “＋ Criar complicação personalizada”: nome, descrição, † e efeitos numéricos (atributos, perícias, Defesa, resistências, PV/PM total ou por nível). Ficam em `ficha.rx.cust` e os efeitos entram no total automático.

## Criador de conteúdo (js/custom.js)
Aba ⚖️ Regras → “Criador de conteúdo”: cria classes (inclusive variantes), raças e origens com habilidades. Salvo em localStorage `arton_custom_v1`; exportar/importar .json. Entram no catálogo com f:"Personalizado".


## 📖 Scriptorium (livros, cadernos e pergaminhos 3D)

### v123 — Celular + importar/exportar
- Veja o item "📱 Scriptorium no celular + importar/exportar" em *Ajustes recentes*. Formato do arquivo: `{format:"scriptorium-livros",version:1,exportedAt,books:[{kind,name,cover,paper,typography,pages:[…]}]}`; também aceita um livro solto ou uma lista de livros.

### v118 — Scriptorium: mais opções, mais leve, novo nome
- **Nome:** tudo que dizia "Heavy Lore" agora é **Scriptorium** (pasta `scriptorium/`, `js/scriptorium.js`, `supabase/scriptorium.sql`). Os livros já salvos continuam: o banco local (`arton_heavylore`) e as tabelas `hl_*` mantêm o nome interno de propósito, para não perder nada. Quem já rodou o SQL antigo **não precisa rodar de novo**.
- **Novas opções:** 9 papéis (Linho, Papel de Arroz, Rosado, Verde-sálvia, Açafrão, Defumado, Osso, Meia-noite), 11 tintas, 6 metais (Cobre, Bronze, Ouro-rosa, Mithril, Obsidiana, Azinhavre), 7 ceras de selo, 6 madeiras de haste, 4 tintas de carimbo, 10 tipografias novas, mais cores de capa/faixa/fecho. Os nomes das tipografias agora estão em português.
- **Desempenho:** lista de livros locais lê só um índice leve (antes carregava os livros inteiros, imagens incluídas); pacote é pré-baixado ao encostar no botão; 3D vem em segundo plano depois de abrir a estante (não em rede lenta/economia de dados); fontes, sons e blocos ficam em cache sem ir à rede (`sw.js`, cache `arton-scriptorium-v2` — suba o número se editar arquivos dessas pastas); 3D com resolução menor em celular e sem desenhar com a aba escondida; verificação de campanha pausada com a aba escondida.
### v120 — Chat da mesa: escolher o personagem que rola
- Novo seletor **🧙 Personagem** no chat (abaixo de "🎲 Mesa"). `@for`, `@luta`, `@nivel`…, `/m` (macros) e `/gastar` / `-1 pv` agora usam a **ficha escolhida ali**, não só a ficha aberta na tela. O nome dela também aparece nas rolagens enviadas à mesa.
- **🎯 Token selecionado (mesa tática):** nova opção do seletor. O chat passa a rolar como o token que você clicou no VTT: `@for`, `@luta`… vêm da ficha vinculada ao token e `@def`, `@pv`, `@pm`, `@pvmax`, `@pmmax` vêm do **token** (com condições e efeitos). `/gastar`, `-1 pv` e macros descontam da ficha e o token se atualiza na hora. O último token selecionado é mantido ao clicar no vazio.
  - **Token de ameaça** (vindo do bestiário, sem ficha): as variáveis saem do próprio bestiário — `@for @des @con @int @sab @car`, `@fort @refl @vont`, `@perc`, `@inic`, perícias listadas (ex.: `@enga`, `@inti`), além de `@def`, `@pv`, `@pm` do token. Variáveis que a ameaça não tem (ex.: `@luta`) dão erro "Variável desconhecida". `/gastar` e `-1 pv` não se aplicam a esses tokens.
  - Token **sem ficha e sem ameaça**, token **de outro jogador** (jogador só rola como token seu; o mestre, como qualquer um) ou **nenhum token**: cai na ficha aberta e o seletor avisa (ex.: "Goblin sem ficha → usa Fulano").
  - Token com **nome oculto** aparece como "???" na rolagem enviada à mesa. Fora do VTT a opção fica inativa e usa a ficha aberta.
- Padrão: **📂 Ficha aberta** (comportamento antigo). A escolha fica salva neste navegador. Se a ficha escolhida for apagada, volta para a ficha aberta.
- Arquivos: `js/chat.js`, `js/dados.js` (mensagens), `css/chat.css`, `index.html` (versões).
### v120 — Scriptorium dentro do VTT
- O Scriptorium **saiu da guia principal** (cabeçalho e Início) e agora vive só no VTT: um **ícone 📖 na barra esquerda** da mesa tática (acima do botão ☰ Painel). O mestre cria e entrega livros, cadernos e pergaminhos (ler/editar, ou "abrir agora") sem sair do mapa; o jogador abre a mochila ali mesmo.
- **Sem peso extra:** o botão só delega o clique em `js/scriptorium.js`; nada é baixado ao carregar a página — o pacote pesado só baixa ao abrir (pré-carga ao encostar no ícone). A mesa do Scriptorium segue a campanha do VTT (modo "auto"). Oculto no modo espectador.
- **Correção:** "Números de PV/PM" (só para o mestre) agora esconde **só os números**; as barrinhas de PV/PM continuam visíveis no token e na iniciativa. Para esconder a barra, use "Barra de PV" / "Barra de PM".
- **Correção:** "Defesa" (só para o mestre) agora esconde **só o valor**: a bolinha 🛡 continua no token (e a linha no "analisar"), mas os jogadores veem "?" no lugar do número.
- Arquivos: `js/vtt.js` (ícone), `js/vtt-barras.js` (grupo solo na barra esquerda), `js/scriptorium.js` (clique + pré-carga), `js/vtt-espectador.js`, `index.html` (versões).
### v119 — Scriptorium: opções dos 20 deuses
- **Consagrar a um deus:** na encadernação (livro, caderno e pergaminho) há um seletor logo abaixo do título da capa. Ao escolher um deus, aplica de uma vez sigilo, cor da capa, acabamento/metal, cera do selo (pergaminho), madeira das hastes, tinta de carimbo (caderno), papel, tinta e tipografia daquele deus. Depois dá para mudar qualquer item à mão.
- **20 sigilos novos** (um por deus, desenhados em vetor), **20 ceras** ("Cera de Khalmyr"…), **20 tintas** ("Tinta de Khalmyr"…) e 20 cores de capa derivadas das cores dos temas dos deuses.

- Botão **📖 Scriptorium** no cabeçalho e no Início. Estante (mestre / uso solo) e mochila (jogador), encadernação, escrivaninha e leitor 3D.
- **Leve:** `js/scriptorium.js` (pequeno) é a única parte sempre carregada. O pacote `scriptorium/hl.js` baixa ao abrir; o three.js (3D) só baixa ao ler um livro; fontes e sons carregam só os usados (sons em mp3, ícones em SVG).
- **Onde ficam os livros:** seletor "Mesa" na própria janela. *Só local* = neste aparelho (IndexedDB). Campanha = Supabase: rode **`supabase/scriptorium.sql`** uma vez. O mestre cria/entrega (ler ou editar) e pode "abrir agora" para os jogadores.
- Imagens colocadas em páginas/emblemas são reduzidas e guardadas dentro do livro (limite ~7 MB por livro na campanha).

## Economia de memória (v1.2.1)
- **Tokens de ameaças mais leves:** os 378 WebP de `img/tokens/` foram recomprimidos (7,0 MB → ~3,5 MB, mesmo 256 px). A biblioteca de tokens usa miniaturas de 96 px em `img/tokens/mini/` (o token aplicado no mapa continua com a arte de 256 px), mostra 48 por vez e decodifica as imagens de forma assíncrona. **A pasta `img/tokens/mini/` precisa subir junto.** `rhandomm-c.webp` está vazio (0 bytes) desde o pacote original.
- **Fichas de ameaças sob demanda (`js/data/ameacas-loader.js`):** `AMF` nasce vazio; os 10 arquivos `*-fichas.js` (~2 MB) só são baixados quando a aba 🐉 Ameaças ou o VTT são abertos (ou quando um código precisa de uma ficha). `carregaAmeacas()` devolve uma Promise e dispara o evento `amf-pronto`. `ameacas-fichas.js` agora faz `AMF.push(...)` em vez de `const AMF=`. Ameaças criadas pelo usuário continuam indo para o fim da lista.
- **Mapas do VTT:** imagem local acima de 2560 px é reduzida ao importar (`vtReduBlob` em `js/vtt.js`); a escala do mapa continua pela largura original (`ow`), então o tamanho no mapa não muda.
- Já existiam (`js/economia.js`, `js/temas.js`, `css/base.css`): descarte das listas ao trocar de aba, cache de imagens do VTT limitado, modo 🍃 Eco, respeito a "reduzir movimento" e chat limitado a 300 mensagens.
- **Tema em pausa no VTT (`css/vtt-pausa.css`, `js/vtt.js`, `js/deuses-fx.js`):** com a mesa tática aberta, `html[data-vtt]` desliga as animações, camadas de fundo, desfoques e as partículas dos temas de deuses fora da mesa; ao fechar o VTT tudo volta. Medido: parado ~0,3% de CPU com 40 tokens; as animações ativas caem de 3 para 0.
- **Não minificado de propósito:** testei esbuild nos JS/CSS e o ganho foi só ~4% (os arquivos já são compactos), então o código segue legível para edição.



---

## Novidades da v127 — automação da mesa, do site e da publicação

**Na mesa (todos os módulos guardam dados só no navegador; nada novo no Supabase):**
- **⚔️ Encontro** (`js/encontro.js`) — botão no topo e no VTT (ao lado de 🐉 Ameaça). Busca ameaças, mostra o XP do encontro, 🗺️ coloca todas no VTT (numeradas, ocultas, com iniciativa rolada), junta o **XP de cada ameaça derrotada** num “pote”, ⭐ divide o XP entre as fichas escolhidas (avisa quem já pode subir de nível), 💎 sorteia o tesouro de cada derrotado (Tabela 8-1 do Escudo) e 🎁 entrega dinheiro e itens às fichas.
- **💀 Estado a 0 PV** (`js/automacao-mesa.js`) — token de personagem a 0 PV ganha *Inconsciente*; ameaça ganha 💀 *Derrotado*. Some sozinho se voltar a ter PV. Desligar: `arton0pv.liga(false)`.
- **🏕️ Descanso completo** — depois de “Descanso 1×/Total” na ficha, pergunta se também enche os contadores e encerra condições/efeitos do token.
- **📔 Diário da sessão** (`js/diario.js`) — registra rolagens, derrotados, XP, tesouro, descansos e suas notas; resumo automático; exporta Markdown/TXT.
- **🖨️ Imprimir / PDF** (`js/impressao.js`) — botão no cabeçalho da ficha; folha A4 limpa.
- **🧠 Névoa com memória** (`js/vtt-visao.js`) — com visão dinâmica, o que o aparelho já viu fica “lembrado” (meio escuro). Liga/desliga e “🧹 Esquecer” no painel da névoa. Cobre de −60 a 180 casas.
- **⚙️ Efeitos automáticos nos poderes** (`js/efeitos-auto.js`, dados em `js/data/efeitos-auto.js`) — opção em Ficha → Ajustes (ligada em fichas novas, desligada nas antigas). Hoje cobre 22 poderes com bônus simples e incondicionais; veja `tools/efeitos-revisar.md`.

**Já existiam e não foram refeitos:** dano contínuo e PM sustentado no início do turno, penalidades de condição, e “⚔️ Atacar” da ameaça (botão direito no token).

**Publicação e manutenção (`tools/`, `tests/`, `.github/workflows/`):**
- `deploy.yml` — publica no GitHub Pages a cada push (Settings → Pages → Source: *GitHub Actions*); valida dados e carimba `?v=hash`.
- `teste.yml` + `tests/smoke.mjs` — abre o site num Chromium, visita as abas, cria ficha, abre o VTT e falha com qualquer erro de JS. Local: `npm i playwright && node tests/smoke.mjs`. Verificações extras: `SMOKE_EXTRA=tests/novos.mjs node tests/smoke.mjs`.
- `tools/validate-data.mjs` — confere as fichas de ameaças (ids, ND, PV, Defesa, valores fora do padrão).
- `tools/stamp-versions.mjs` — carimba versões (rode antes de zipar, ou deixe o deploy fazer).
- `tools/build-sql.mjs` → `supabase/00-tudo.sql` — um único SQL com tudo em ordem (jukebox fica de fora, por exigir passos extras).
- `manter-supabase-ativo.yml` — consulta diária que evita a pausa do plano grátis.
- `backup-campanhas.yml` + `tools/backup-supabase.mjs` — backup semanal em JSON (precisa dos segredos `SUPABASE_URL` e `SUPABASE_SERVICE_KEY`; a chave service_role nunca vai para o site).
- `tools/gerar-efeitos.mjs` — regenera `efeitos-auto.js` a partir do catálogo.

**Pendência de dados:** ficha #4108 (Chiisaku, *A Libertação de Valkaria*) está sem Defesa numérica; o validador a trata como aviso até você conferir no livro.

**Iniciativa (`js/iniciativa.js`)** — a rolagem do VTT é d20 + a perícia Iniciativa da ficha (já com atributo, treino, bônus, condições e efeitos). Token sem ficha visível usa o modificador guardado no token (`imod`, atualizado sozinho pelo aparelho de quem enxerga a ficha); se não houver nenhum, rola +0 e avisa quem ficou sem. Cada cartão da lista de iniciativa ganhou um 🎲 para rolar só aquele token (o jogador rola o próprio). Teste: `SMOKE_EXTRA=tests/iniciativa.mjs node tests/smoke.mjs`.

### v149 — 🥷 Furtividade e Ladino no VTT
- Nova condição **🥷 Furtivo**. Botão direito no token → **Esconder-se…** rola Furtividade × Percepção (−5 ao se mover, −20 ao atacar; Sombra muda isso) e guarda quem percebeu.
- Ataque pelo VTT: alvo que não percebeu fica desprevenido (−5 na Defesa) e o atacante se revela. Atacar um furtivo não percebido tem 50% de falha.
- Ladino: Ataque Furtivo automático (desprevenido ou flanqueando, até 9 m, 1×/rodada em combate, sem multiplicar no crítico), flanqueio (+2), Assassinar, Emboscar, Especialista, Mente Criminosa, Sombra, A Pessoa Certa. Roubo de Mana, Mão na Boca e Ladrão Arcano saem como lembrete.
- Condição **🛡️ Imune a crítico** bloqueia o Ataque Furtivo.
- Vale para **Atacar** (botão direito) e para o ataque da mini-ficha com um único alvo marcado (tecla T). Não vale para rolagens pelo chat ou pela ficha.
- Arquivos: `js/vtt-furtivo.js` (novo), `js/vtt-menu.js`, `js/vtt-combate.js`, `js/vtt.js`, `index.html`, `tests/furtivo.mjs`.

### v150 — 📱 Botão “☰ Ações” no VTT
- Em telas de toque, o botão abre o mesmo menu do botão direito: toque nele e depois num token ou no mapa. Não muda o token selecionado (quem ataca).
- Arquivos: `js/vtt-menu.js`, `css/vtt-menu.css`, `index.html`.

### v152 — correção do “☰ Ações” no celular
- Depois de um zoom com dois dedos o toque era ignorado (o botão ficava em “Cancelar” e segurar o dedo também parava).
- O toque que abria o menu não aperta mais uma opção sozinho (inclusive ao escolher o alvo do “Atacar…”).

## Início: Aprender e Comandos
As abas 🎓 Aprender (tutorial de jogador e mestre) e 🎲 Comandos (exemplos de rolagem e de fórmulas) ficam em `js/aprender.js` e `css/aprender.css`. Para incluir uma lição ou um exemplo, edite as listas `L`, `C` e `F` no início do arquivo.

## Regras por campanha
Fichas de campanha usam só as regras que o mestre liga na tela da campanha (`js/regras-campanha.js`). No Supabase, rode uma vez `supabase/regras-campanha.sql`.

## Devoção
Quem pode ser devoto de quem fica em `js/devocao.js` (Deuses de Arton p. 34, multiclasse, listas próprias do Mitos).

### v153 — 🙏 Devoção em mão dupla (classe ↔ divindade)
- Antes, raça e classe filtravam a lista de divindades. Agora a divindade escolhida também filtra o campo **Classe**: só aparecem as que mantêm a devoção válida com a raça da ficha (`DV.classePode`, em `js/devocao.js`).
- Sem classe escolhida, a divindade não fica mais travada por causa da raça.
- Divindades não permitidas também somem da lista (antes ficavam cinza). Com **Devoções Abertas** ligada, a ficha avisa que nada é filtrado.
- Vale a regra do livro: se a raça já permite o deus, qualquer classe serve (druida e paladino continuam restritos).

## 📍 Locais da mesa no Mapa de Arton
- **📍 Novo local** abre um formulário com nome, categoria (muda o ícone), descrição e quem vê.
- O mestre cria, edita, revela e esconde; os jogadores só recebem os visíveis.
- **Rode `supabase/mapa-locais.sql`** no Supabase (ou o `00-tudo.sql`).

## 🗡️ Itens mágicos específicos (`js/fichas/itens-magicos.js`)
- Armas, armaduras e escudos específicos (ex.: Armadura da Luz) entram no inventário já com o perfil do item base, as melhorias, os encantos e os bônus fixos citados na descrição. O preço é o do catálogo.
- Itens que já estavam no inventário ganham o botão **⚙️ Preencher**. Habilidades que causam dano ganham o botão **💥**.
- A RD da Armadura da Luz vale com Código do Herói/de Honra ou devoção a Allihanna, Azgher, Khalmyr, Lena, Marah, Thyatis ou Valkaria (lista `POSITIVOS`).
