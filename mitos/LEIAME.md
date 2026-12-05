# Mitos de Arton — pacote opcional

Esta pasta é independente do resto do site: só tem **dados**. O site carrega o arquivo quando a regra **“Usar Mitos de Arton”** (aba ⚖️ Regras) está ligada.

## Conteúdo (`mitos-de-arton.js`, v1.1.0)
Fontes: PDF *Mitos de Arton* (pp. 5–33, raças) e a **Prévia 04.12.26** (cap. 1 inteiro, em texto). Só regras foram transcritas; o texto de ambientação não (exceto o texto de cada origem).

**Novidades da v1.1.0** (tudo atrás do mesmo botão):
- **8 classes novas**: Bruxeiro, Cosmólogo, Cultivador, Hemófago, Inquisidor, Penitente, Vaqueiro, Xamanista.
- **18 classes variantes**: Defensor, Dragoeiro, Eminente, Ferreiro, General, Glorioso, Maquinista, Metaleiro, Ocultista, Piloto, Pirata, Polimorfo, Presa de Sangue, Punho Divino, Tecelão, Tutor, Vingador, Zelote (PV/PM/perícias copiados da classe-base quando o livro diz “como o X básico”).
- **186 habilidades de classe** (tipo *Habilidade de classe* no Compêndio) das 26 classes.
- **646 poderes de classe**, incluindo os poderes das classes oficiais (Arcanista … Treinador) e os *Truques* do Treinador (nome “Truque: …”).
- **57 poderes gerais** (Combate, Destino, Magia e Tormenta), **78 poderes raciais** novos (um por raça citada) e **11 poderes de grupo**.
- **25 origens** (o texto da prévia anuncia 26; só 25 aparecem).
- Não incluídos ainda: itens (armas, armaduras, etc.), distinções, rituais, deuses, regras opcionais tabelas de nível e os quadros menores (O Braço Direito do General, Zelo Virtuoso do Glorioso, Interações do Maquinista, Técnicas de Seda do Tecelão, Desenvolvimento do Vingador, Abade do Mosteiro do Zelote).
- **Quadros laterais incluídos** (aparecem em “Quadros da classe” no cartão da classe): Bruxeiro (sinais, 8 escolas, Bruxeiros Errantes), Cosmólogo (Oráculo Errante), Cultivador (5 clãs e a Jian), Penitente (5 ordens divinas), Xamanista (Pilares), Piloto (Corin), Punho Divino (Clã da Mão Divina). As linhagens Cósmica, Gnômica e Onírica entram como poderes de Arcanista.
- **37 raças** e **248 poderes** (raciais) da v1.0. Cada poder traz a página do livro (`Mitos de Arton p. N`).
- Novas raças: Altivo, Andarilho, Averiano, Dampíro, Eirin, Entoma (a base + as 12 famílias como “Entoma (Blattodea)” … “Entoma (Siphonaptera)”), Envar, Valquíria.
- Raças modulares (cada escolha dos passos virou um poder racial: *Origem: …*, *Tamanho: …*, *Enxerto/Dom/Presente: …*, *Limitação: …*): Amálgamo, Soberano, Vanir, Volün (com a variante Volün Esotérico).
- Raças extras: Aenir, Alraune, Arachne, Dullahan, Duplo, Jötun, Oni, Pang’rokk.
- Variantes: Alratann, Gatamigo, Mestiço, Mumificado, Subjugado.
- Golens (entram como poderes raciais de **Golem**): 5 chassis, 4 fontes de energia, 14 maravilhas mecânicas e as regras de Melhorias para Chassis e Próteses.
- Tabela 1-1 (atributos, longevidade, devotos) está no resumo de cada raça. Os quadros “Devotos de Si Mesmos” (Vanir) e “Interações Específicas” (Volün) aparecem no cartão da raça.
- **◎** no fim de um poder = ícone de espiral que o livro usa.

## Como usar
1. Deixe esta pasta como `mitos/` ao lado do `index.html` (padrão), ou publique-a à parte.
2. No site: ⚖️ Regras → ligue **Usar Mitos de Arton**. Desligar tira tudo de novo; a escolha fica salva no navegador.
3. Para apontar para outro endereço (repositório separado): em “Onde está o arquivo?”, cole o endereço do `mitos-de-arton.js`. Use um servidor que entregue JavaScript: **GitHub Pages** (`https://SEU-USUARIO.github.io/REPO/mitos-de-arton.js`) ou **jsDelivr** (`https://cdn.jsdelivr.net/gh/SEU-USUARIO/REPO@main/mitos-de-arton.js`). O link *raw.githubusercontent.com* não serve (o navegador não executa como script).

## Formato (para acrescentar mais coisas depois)
O arquivo registra `window.ARTON_PACOTES.mitos` com listas no mesmo formato de `js/data/catalogo.js`: `rac`, `pod` e, se quiser, `mag`, `cls`, `ori`. Nomes repetidos são ignorados.

## Pontos do PDF a conferir
- Dois trechos citam página em branco “(p. @@)”: Entoma (Mantodea) → Garras; Subjugado → Cobaia d’O Fim.
- Alratann: o PDF diz que Criatura Fúngica “substitui Bênção da Natureza”, mas o poder de Alraune se chama Bênção da Floresta.
- Amálgamo, Passo 2: o texto diz “pequeno, médio ou grande”, mas lista também Minúsculo (mantive os quatro).
- Grafias: Hynnin → Hyninn; “Élitros” aparece como “Elitras” no PDF; “Filosofia Jötnar” virou *Filosofia Jötun* no nome do poder. Pequenos erros de digitação do PDF foram corrigidos (órgãos, período, crepitante).
- Fonte de Energia Arcana/Espiritual/Onírica/Psíquica e as maravilhas de golem não mostram espiral no texto do PDF; confira no livro se alguma deveria ter.

## Conferir na v1.1.0 (extraído de um texto com colunas e quadros misturados)
- Alguns poderes ainda carregam resto de quadro ou foram cortados pela diagramação. Poderes com texto longo ou cortado (confira no livro): Alterar a Magia, Golpe Final, Super Gattai, Vínculo do Caçador, Yrden, Oráculo dos Deuses, Vínculo das Almas, Peste Rubra (o texto é interrompido pelo quadro “Clãs de Cultivo”), Intenção, Humilhação: Contrição, Vínculo do Ceifador, Tutor de Tropas, Bênção das Três Deusas, Sinfonia da Destruição, Poder de Inventor (Piloto), Kishin, Rei dos Piratas, Ascenção Tribal, Traça de Livros, Campeão Divino.
- **Ocultista** e **Zelote**: PV e PM não puderam ser lidos (Ocultista usa o Frade, que não está nos dados do site); o cartão mostra só as perícias.
- A *Runomancia* do Inventor leva junto o texto do quadro de regras de runas.
- Os poderes de classe vêm sem a página do livro (campo de fonte só diz “Mitos de Arton”) e sem custo/execução em PM.
- Grafias do PDF mantidas, com ajuste só de maiúsculas nos títulos (ex.: “Alinkunhá Irmão” × “Alikunhá” na tabela).
