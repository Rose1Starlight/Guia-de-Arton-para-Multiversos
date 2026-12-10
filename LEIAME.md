# Guia de Arton para Multiversos

Abra `index.html` no navegador (não precisa de servidor). Os dados ficam salvos no próprio navegador (localStorage).

## 🆕 Ajustes recentes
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
- **Aba ⚖️ Regras → “Usar Prazeres de Arton”**, logo abaixo do Mitos. Ligado (com confirmação de 18+), carrega `prazeres/prazeres-de-arton.js`: 9 raças/variantes, 9 classes, 10 origens e 287 poderes, mais um bloco de regras de referência no cartão. Desligado, tudo some. Funciona junto ou separado do Mitos. Veja `prazeres/LEIAME.md`.

## 📜 Mitos de Arton (pacote opcional — `mitos/`, `js/mitos.js`)
- **Aba ⚖️ Regras → “Usar Mitos de Arton”:** interruptor no topo. Ligado, o site carrega `mitos/mitos-de-arton.js` e acrescenta ao catálogo 37 raças, 27 classes (8 novas + 19 variantes), 26 origens e cerca de 1.200 poderes e habilidades (raças modulares, extras, variantes, golens, poderes de classe, gerais, da Tormenta, raciais e de grupo); desligado, tudo some. A escolha fica salva (`arton_mitos_v1`) e o pacote é recarregado ao abrir o site.
- Os dados ficam **numa pasta separada** (`mitos/`), pensada para ir depois para outro repositório: no cartão, “Onde está o arquivo?” permite trocar o endereço (GitHub Pages ou jsDelivr). Veja `mitos/LEIAME.md`.
- Compêndio: novo livro **Mitos de Arton** no filtro de Poderes; em Raças, Classes e Origens, busque “Mitos de Arton”. Cartões de raça e de classe mostram quadros laterais (campo `x`); os de classe também têm tabela de níveis e história.
- Fichas já salvas não mudam; o carregamento funciona abrindo o `index.html` direto (sem servidor).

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
- **Aplica-se a** (cada efeito de arma): **todas as armas (geral)**, só corpo a corpo (Luta), só à distância (Pontaria), **só esta arma** (quando o efeito está na própria arma), **só Desarmado** ou **uma arma específica** do inventário. Efeitos antigos continuam valendo para todas as armas.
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
- **Raças jogáveis (40 entradas):** Meio-Orc, Orc, Tabrachi, Trog Anão, Ogro, Bugbear, Hobgoblin, Centauro, Gnoll, Kaijin, Kappa, Mashin, Nezumi, Minauro, Kobolds, Harpia, Ceratops, Pteros, Velocis, Voracis, Yidishan, Elfo-do-Mar, Nagah (macho/fêmea), Finntroll, Tengu, Kallyanach, Soterrado e as 12 heranças de Moreau (Coruja, Hiena, Raposa, Serpente, Búfalo, Coelho, Crocodilo, Gato, Leão, Lobo, Morcego, Urso).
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
- Botão **🎨 Temas** no topo: 40 paletas — as 20 originais (Neon, Cyberpunk, Synthwave, Terminal, Arcade, Medieval, Steampunk, Floresta Élfica, Arcano, Realeza, Sakura, Maré, Gelo, Deserto, Pântano, Brasa, Ferro, Tenebra, Leitura e Alto contraste) mais 20 novas: Pergaminho, Taverna, Castelo, Cruzado, Grimório, Nórdico, Egito Antigo, Roma Imperial, Edo, Sépia, Jornal, Dragão Ancestral, Noir, Minimalista, Moderno, Menta, Retrô 70, Vaporwave, Cosmos e Olimpo, cada uma com versão **escura e clara** (todas com contraste de texto ≥ 5:1).
- Modo: Escuro / Claro / Automático (segue o sistema). O botão **◐ Modo** alterna rapidamente.
- A escolha fica salva no navegador (`arton_skin`, `arton_mode`) e é aplicada antes de pintar a página.
- Para criar outro tema, copie um bloco `[data-skin=...]` em `temas.css`, registre o nome em `SKINS` (`temas.js`).
- **Fundos e personalidade (`css/fundos.css`, arquivo gerado):** cada tema tem fundo próprio feito de gradientes + padrões SVG pintados com as cores do tema (engrenagens, flocos de neve, pétalas, runas, hieróglifos, chuva de código, estrelas, colunas gregas etc.), muitos com animação suave (neve, brasas, chuva, estrelas, nuvens, tochas piscando). Também têm enfeite no cabeçalho, símbolo no marcador, título com estilo próprio (metal dourado, listras retrô, tinta de jornal...) e moldura dos cartões. As animações podem ser ligadas/desligadas em 🎨 Temas → *Animações do fundo* (salvo em `arton_anim`) e funcionam mesmo com "reduzir movimento" ligado no sistema (que continua desligando as animações da interface). O seletor 🎨 mostra a prévia do fundo de cada tema. Alto contraste fica sem fundo, de propósito.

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
