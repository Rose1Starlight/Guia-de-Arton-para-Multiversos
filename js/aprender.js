/* =====================================================================
   Início → 🎓 Aprender (tutorial interativo) e 🎲 Comandos (rolagens e automação).
   Separado em Jogador e Mestre. Os exemplos de rolagem usam o motor real do chat (dxLinha),
   mas rolam só aqui: não vão para a mesa e não gastam nada. As fórmulas usam efVal (Automação).
   Progresso em localStorage (arton_aprender).
   ===================================================================== */
(function(){
 'use strict';
 const ini=document.querySelector('#v-inicio .ini');if(!ini)return;
 const K='arton_aprender';
 let E={aba:'visao',papel:'jogador',feitas:{},aberta:{},sub:'rolar',busca:''};
 try{E=Object.assign(E,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
 const guarda=()=>{try{localStorage.setItem(K,JSON.stringify(E))}catch(e){}};
 const h=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const q=s=>document.querySelector(s);
 const semAcento=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

 /* ---------- “me leva lá” ---------- */
 function destaca(sel){setTimeout(()=>{const el=[...document.querySelectorAll(sel)].find(x=>x.offsetParent!==null||x.getClientRects().length);if(!el)return;
  el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('apr-luz');setTimeout(()=>el.classList.remove('apr-luz'),3200)},250)}
 const clica=sel=>{const b=q(sel);if(b)b.click();return !!b};
 const IR={
  aba:(v,alvo)=>()=>{go(v);if(alvo)destaca(alvo)},
  ficha:(tab,alvo)=>()=>{go('fichas');let f=null;try{f=cur()}catch(e){}
   if(!f){toast('Crie ou abra uma ficha primeiro (botão ＋ Nova ficha).');destaca('#fx [data-a="nova"]');return}
   setTimeout(()=>{clica(`#fx [data-a="tab"][data-id="${tab}"]`);destaca(alvo||`#fx [data-a="tab"][data-id="${tab}"]`)},150)},
  chat:(txt,alvo)=>()=>{chAbrir(true);const i=q('#chin');if(i&&txt)i.value=txt;destaca(alvo||'#chin')},
  vtt:alvo=>()=>{clica('#vttb');if(alvo)setTimeout(()=>destaca(alvo),600)},
  botao:sel=>()=>{if(!clica(sel))toast('Esse botão ainda não apareceu na tela.')},
  comandos:sub=>()=>{E.sub=sub||'rolar';abre('comandos')}
 };

 /* ---------- lições ---------- */
 /* {id, ic, t, resumo, passos:[], dicas:[], ir:[rótulo, função][], quiz:{p, o:[], c, e}} */
 const L={jogador:[
  {id:'site',ic:'🧭',t:'Conhecendo o site',r:'O que existe em cada área e onde seus dados ficam guardados.',
   p:['No topo ficam as áreas: Fichas, Compêndio (com Ameaças e Deuses Menores), Mercado, Regras e Campanhas.','O menu de ferramentas reúne VTT, Jukebox, Encontro, Diário e Calendário.','O botão 💬 Mesa, sempre visível, abre o chat onde as rolagens aparecem.','Fichas locais ficam salvas neste navegador. Use Exportar para ter uma cópia de segurança.'],
   d:['Em 🎨 Temas você muda a aparência, inclusive os dados 3D.','Na aba Mercado e no Compêndio, a tecla / vai direto para a pesquisa.'],
   ir:[['Abrir o Compêndio',IR.aba('compendio')],['Ver as Fichas',IR.aba('fichas')]],
   q:{p:'Onde ficam as fichas locais?',o:['Num servidor, automaticamente','Neste navegador','No chat'],c:1,e:'Elas ficam no navegador. Para levar a outro lugar, exporte ou entre na sua conta.'}},
  {id:'ficha',ic:'📜',t:'Criando seu personagem',r:'Da ficha em branco ao herói pronto.',
   p:['Em Fichas, toque em ＋ Nova ficha.','Preencha nome, raça, origem, classe, nível e divindade.','Distribua os atributos e marque as perícias treinadas.','Use ⟳ Sincronizar para receber as habilidades de raça e classe, e atenda aos avisos ✨ Escolher.'],
   d:['Já tem ficha no Foundry? Use ⇪ Importar e escolha o arquivo .json.','A aba 🗺️ Plano permite planejar os próximos níveis.'],
   ir:[['Ir para Fichas',IR.aba('fichas','#fx [data-a="nova"]')],['Abrir o Plano',IR.ficha('plano')]],
   q:{p:'As habilidades da classe não apareceram. O que fazer?',o:['Apagar a ficha','Usar ⟳ Sincronizar','Digitar tudo à mão'],c:1,e:'Sincronizar adiciona o que a raça e as classes dão até o nível atual.'}},
  {id:'poderes',ic:'💠',t:'Poderes e magias',r:'Como achar, adicionar e usar.',
   p:['No Compêndio, filtre por classe, raça, círculo ou escola.','Na ficha, a aba 💠 Poderes e a ✨ Magias têm o catálogo para adicionar.','Poderes que a ficha não pode pegar ficam escondidos; “Mostrar bloqueados por requisito” explica o motivo.','Abra um poder para ler o texto e usar os botões dele.'],
   d:['O botão 💬 manda o texto de um poder ou magia para o chat da mesa.'],
   ir:[['Aba Poderes',IR.ficha('pod')],['Aba Magias',IR.ficha('mag')]],
   q:{p:'Um poder não aparece no catálogo da ficha. Qual o motivo mais provável?',o:['Falta um requisito (nível, classe, raça ou divindade)','O site quebrou','Só o mestre pode ver'],c:0,e:'Marque “Mostrar bloqueados por requisito” para conferir.'}},
  {id:'equip',ic:'🎒',t:'Comprando e equipando',r:'Do Mercado até a ficha.',
   p:['No Mercado, adicione itens ao carrinho.','Abra o carrinho, escolha a ficha que recebe e toque em “Comprar e enviar para a ficha”.','No Inventário, equipe armas, armaduras e itens vestidos.','As armas equipadas aparecem como ataques na aba Principal.'],
   d:['Marque “Equipar automaticamente” no carrinho para pular um passo.','Para passar um item a outro jogador da campanha, use 🎁.'],
   ir:[['Abrir o Mercado',IR.aba('mercado','#q')],['Meu Inventário',IR.ficha('inv')]],
   q:{p:'Comprou uma espada e ela não aparece nos ataques. Por quê?',o:['Precisa equipá-la','Precisa reiniciar','Espadas não atacam'],c:0,e:'Só armas equipadas entram nos ataques.'}},
  {id:'rolar',ic:'🎲',t:'Rolando dados',r:'Pela ficha ou digitando no chat.',
   p:['Clique numa perícia, atributo ou ataque da ficha para rolar.','Shift + clique rola com vantagem; Alt + clique, com desvantagem.','Com a 🪟 janela de modificadores ligada, some bônus como +2 ou +1d4 antes de rolar.','No chat 💬 Mesa, digite a rolagem e aperte Enter.'],
   d:['No celular, use os botões de vantagem e desvantagem do chat.'],
   ir:[['Abrir o chat com um exemplo',IR.chat('1d20+5 ca19 ; Dano: 1d8+3')],['Ver todos os comandos',IR.comandos('rolar')]],
   q:{p:'Como rolar um d20 com vantagem no chat?',o:['d20 vant','2d20+vant','d20++'],c:0,e:'“d20 vant” (ou adv) rola 2d20 e fica com o maior.'}},
  {id:'recursos',ic:'💧',t:'PM, PV e usos',r:'Gastar, recuperar e não se perder.',
   p:['Ao lançar uma magia, a janela calcula o custo com os aprimoramentos e desconta os PM.','PM e PV temporários são sempre gastos primeiro.','Crie contadores para cargas, chi ou usos por cena.','Use Nova cena ou Novo dia para recuperar os usos.'],
   d:['No chat, /gastar 2pm ou -1 pv desconta sem precisar abrir a ficha.'],
   ir:[['Aba Principal',IR.ficha('main')],['Comandos de gasto',IR.comandos('rolar')]],
   q:{p:'Você tem 3 PM temporários e gasta 5 PM. O que acontece?',o:['Sai tudo dos PM normais','Saem os 3 temporários e mais 2 normais','Nada é gasto'],c:1,e:'Os temporários saem primeiro.'}},
  {id:'auto',ic:'⚙️',t:'Automação e efeitos',r:'Deixe a ficha fazer as contas.',
   p:['Em ⚙️ Automação, ache o poder ou item e use ＋ Efeito….','Escolha o alvo (PV, Defesa, dano…) e escreva um número ou fórmula, como @nivel.','A aba 🧪 Efeitos serve para bônus temporários.','Ligue ou desligue cada fonte pela caixa ao lado do nome.'],
   d:['Uma fórmula inválida vale 0: confira o resultado depois do =.'],
   ir:[['Abrir Automação',IR.ficha('aut')],['Calculadora de fórmulas',IR.comandos('auto')]],
   q:{p:'Qual valor dá +1 de PV a cada 2 níveis?',o:['@nivel*2','@nivel/2','2/@nivel'],c:1,e:'@nivel/2 arredonda para baixo só no final.'}},
  {id:'macros',ic:'🎯',t:'Macros e atalhos',r:'Uma palavra para repetir a rolagem de sempre.',
   p:['No chat: /def atq = 1d20+@luta ca19 ; Dano: 1d8+@for.','Depois é só digitar /atq (ou atq).','Na aba 🎲 Macros da ficha, cada macro pode ter custo em PM, PV ou contadores.','Rode uma macro da ficha com /m Nome.'],
   d:['Acrescente algo na hora: /atq vant.'],
   ir:[['Aba Macros',IR.ficha('mac')],['Criar um atalho agora',IR.chat('/def atq = 1d20+@luta ca19 ; Dano: 1d8+@for')]],
   q:{p:'Como listar seus atalhos?',o:['/atalhos','/lista','/todos'],c:0,e:'/atalhos (ou /macros) mostra o que você criou.'}},
  {id:'campanha',ic:'🏰',t:'Entrando numa campanha',r:'Jogar online com o grupo.',
   p:['Em Campanhas, entre na sua conta.','Toque em entrar com código de convite e digite o código do mestre.','Envie ou crie sua ficha na campanha.','No chat, confira a mesa e o personagem escolhidos no topo.'],
   d:['O seletor do chat define quem vê: todos, só o mestre ou só você.','Quando o mestre pedir um teste, um botão 🎲 Rolar aparece no chat.'],
   ir:[['Abrir Campanhas',IR.aba('campanhas')],['Abrir o chat',IR.chat('','#chvis')]],
   q:{p:'Como rolar escondido dos outros jogadores, mas visível ao mestre?',o:['/eu 1d20','/gm 1d20','/pub 1d20'],c:1,e:'/gm mostra para você e para o mestre.'}},
  {id:'mesa',ic:'🗺️',t:'Jogando na mesa tática',r:'Mover, medir e agir no mapa.',
   p:['Abra o VTT e selecione o seu token (tecla V para mover).','Meça com R (régua), C (círculo), K (cone), L (linha) e Q (quadrado).','Aperte Z para dar um ping no mapa e segure X para mostrar o cursor.','Abra a mini-ficha do token para atacar e lançar magias sem sair do mapa.'],
   d:['No chat, escolha 🎯 Token selecionado para @def, @pv e @pm virem do token.','💀 e 💚 numa rolagem aplicam dano ou cura no token selecionado.'],
   ir:[['Abrir o VTT',IR.vtt('.vtferr')]],
   q:{p:'Qual tecla abre a régua?',o:['M','R','G'],c:1,e:'R mede distância.'}}
 ],
 mestre:[
  {id:'m-camp',ic:'🏰',t:'Criando a campanha',r:'Reunir o grupo online.',
   p:['Em Campanhas, entre na conta e crie a campanha: você será o mestre.','Passe o código de convite aos jogadores.','Ajuste quem vê e quem edita cada ficha (há exceções pelo botão 🔑).','Se quiser ajuda na mesa, promova um jogador a assistente e marque o que ele pode fazer.'],
   d:['O modo online precisa do projeto Supabase configurado. Sem ele, o site funciona só neste aparelho.'],
   ir:[['Abrir Campanhas',IR.aba('campanhas')]],
   q:{p:'Como um jogador entra na sua mesa?',o:['Pelo código de convite','Só por e-mail','Não entra'],c:0,e:'O código de convite é o caminho.'}},
  {id:'m-cenas',ic:'🎬',t:'Preparando cenas e mapas',r:'Monte tudo antes da sessão.',
   p:['No VTT, abra 🎬 Cenas e crie uma cena para cada lugar.','Em 🖼️ Biblioteca de mapas, adicione a imagem e arraste para a cena.','Use a ferramenta 🧩 Mapas (tecla M) para posicionar e redimensionar.','Ajuste a grade até o quadrado bater com o desenho.'],
   d:['Duplicar uma cena copia regras e mapas, sem os tokens.'],
   ir:[['Abrir o VTT',IR.vtt('#vtcenb')]],
   q:{p:'Qual tecla move e redimensiona mapas?',o:['M','V','P'],c:0,e:'M abre a ferramenta de mapas, só para o mestre.'}},
  {id:'m-luz',ic:'💡',t:'Paredes, luz e névoa',r:'Esconda o que os jogadores não devem ver.',
   p:['Desenhe paredes e portas com 🧱.','Coloque luzes com 💡.','Use 🌫️ Névoa de guerra para revelar aos poucos.','Com “Cena escura” ligada, ajuste a intensidade da escuridão.'],
   d:['Paredes e portas bloqueiam a luz.','🟫 marca terreno difícil e 📌 deixa notas no mapa.'],
   ir:[['Abrir o VTT',IR.vtt('#vtfl-right')]],
   q:{p:'O que bloqueia a luz de uma tocha?',o:['Paredes e portas','Notas no mapa','A grade'],c:0,e:'Só paredes e portas cortam a luz.'}},
  {id:'m-tokens',ic:'🐉',t:'Ameaças e tokens',r:'Do bestiário ao mapa.',
   p:['Pesquise em Compêndio → Ameaças ou use 🐉 Ameaça dentro do VTT.','O token nasce com a arte, quando existe, e com a ficha da ameaça.','Oculte o nome para os jogadores verem “???”.','Crie criaturas próprias com 🛠️ Criar ameaça.'],
   d:['Modificar uma ameaça reajusta ataque, dano e CD ao mudar o ND.'],
   ir:[['Ver as Ameaças',IR.aba('ameacas')]],
   q:{p:'Como esconder a identidade de um vilão?',o:['Ocultar o nome do token','Apagar o token','Desligar o chat'],c:0,e:'Os jogadores veem “???”, você continua vendo o nome.'}},
  {id:'m-enc',ic:'⚔️',t:'Montando um encontro',r:'Ameaças, XP e tesouro num lugar só.',
   p:['Abra ⚔️ Encontro e adicione as ameaças.','Confira o XP do encontro antes de começar.','Use 🗺️ para colocar todas no VTT, numeradas, ocultas e com iniciativa rolada.','Ao fim, divida o XP do pote entre as fichas marcadas.'],
   d:['O 📔 Diário registra rolagens, derrotados, XP e tesouro da sessão.'],
   ir:[['Abrir Encontro',IR.botao('#encb')],['Abrir Diário',IR.botao('#diab')]],
   q:{p:'Os tokens colocados pelo Encontro chegam…',o:['visíveis a todos','ocultos, com iniciativa rolada','sem ficha'],c:1,e:'Revele quando a cena pedir.'}},
  {id:'m-comb',ic:'🩸',t:'Conduzindo o combate',r:'Turnos, dano e condições.',
   p:['Abra ⚔️ a iniciativa e passe os turnos.','Use 💀 ou 💚 numa rolagem para aplicar no token selecionado.','Shift + clique marca vários tokens: dano em área de uma vez, com a RD de cada um.','Ponha condições e efeitos pela barra do token.'],
   d:['A automação desconta RD, testa Sangrando no início do turno e derruba quem chega a 0 PV.','🏁 Fim da cena encerra os efeitos de cena.'],
   ir:[['Abrir o VTT',IR.vtt('#vtinib')],['Dados de dano em área',IR.comandos('rolar')]],
   q:{p:'Como causar o mesmo dano em quatro goblins?',o:['Rolar quatro vezes','Marcar os quatro com Shift + clique e usar 💀','Editar cada ficha'],c:1,e:'A RD é descontada individualmente.'}},
  {id:'m-pede',ic:'🎯',t:'Pedindo testes e mostrando coisas',r:'Chame a mesa para a ação.',
   p:['Numa campanha, o seu chat mostra a barra de pedido de teste.','Escolha a perícia e a CD; marque oculta se os jogadores não devem saber.','Cada jogador rola com um toque e você vê ✅ ou ❌.','Use 📢 para mostrar uma imagem ou texto aos jogadores.'],
   d:['A CD oculta não é enviada aos jogadores: fica só no seu navegador.'],
   ir:[['Abrir o chat',IR.chat('','#chpede')],['Ver Campanhas',IR.aba('campanhas')]],
   q:{p:'Quem vê uma CD oculta?',o:['Todos','Só o mestre','Ninguém'],c:1,e:'Ela nem sai do seu navegador.'}},
  {id:'m-tempo',ic:'🗓️',t:'Tempo, descanso e clima',r:'Passe cenas e dias sem esquecer usos.',
   p:['No VTT, use ⏭ Nova cena ou 🌅 Novo dia para recuperar usos das fichas.','🏕️ Descanso do grupo recupera PV e PM conforme a qualidade.','No Calendário, acompanhe data, lua, estações, clima e eventos.','Crie eventos ocultos para lembretes só seus.'],
   d:['Novo dia também avança a data do calendário.'],
   ir:[['Abrir Calendário',IR.aba('calendario')],['Abrir o VTT',IR.vtt('#vtpassa')]],
   q:{p:'Qual botão recupera também os usos “por dia”?',o:['Nova cena','Novo dia','Fim da cena'],c:1,e:'Novo dia vale para cena e dia.'}},
  {id:'m-apoio',ic:'🛡️',t:'Escudo e ambientação',r:'Referência e clima de mesa.',
   p:['O Escudo do Mestre, no VTT, reúne regras e tabelas à mão.','A 🎵 Jukebox toca música, ambiência e efeitos para a cena.','Os escudos de campanha (Coração de Rubi, Vectora, Guerra Artoniana) ficam no grupo Referência.','Na tela da campanha, abra ⚖️ Regras da campanha e ligue uma por uma. A aba geral ⚖️ Regras vale só para fichas locais.'],
   d:[],
   ir:[['Abrir Jukebox',IR.botao('#jkb')],['Abrir Regras',IR.aba('regras')],['Abrir o VTT',IR.vtt('#vtescb')]],
   q:{p:'Onde ligar regras opcionais para as fichas da campanha?',o:['Mercado','Na tela da campanha','Temas'],c:1,e:'Fichas de campanha só usam o que o mestre liga ali.'}}
 ]};

 /* ---------- exemplos de rolagem: [situação, comando] ---------- */
 const C={jogador:[
  ['⚔️ Atacar e causar dano',[['Golpe de espada longa, ameaça 19','1d20+9 ca19 ; Dano: 1d8+4'],['Machado anão, crítico x3','1d20+8 x3 ; Dano: 1d10+5'],['Arco com flecha flamejante: só a arma multiplica no crítico','1d20+11 x3 ; Flecha: 1d8+2 x3 ; Fogo: 1d6'],['Dois ataques com armas diferentes','Espada: 1d20+9 ; Adaga: 1d20+7'],['Ataque Furtivo do ladino flanqueando','1d20+10 ca19 ; Dano: 1d6+4 ; Furtivo: 4d6'],['Atacando com os atributos da sua ficha','1d20+@luta ; Dano: 1d8+@for']]],
  ['🎯 Testes de perícia e resistência',[['Percepção para notar a emboscada','1d20+@percepcao # ouvindo na mata'],['Com vantagem, ajudado por um aliado','d20+@diplomacia vant'],['Acrobacia na ponte escorregadia, com desvantagem','d20+@acrobacia desv'],['Resistindo ao sopro do dragão','1d20+@reflexos # sopro'],['Três tentativas de arrombar o baú','3x 1d20+@ladinagem'],['Melhor de três d20','3d20kh1+5']]],
  ['✨ Magias e cura',[['Bola de Fogo (o dano; quem passar leva metade)','6d6 # Reflexos reduz à metade'],['Metade do dano já calculada','floor(6d6/2) # passou no teste'],['Curar Ferimentos','Cura: 2d8+2'],['Três projéteis mágicos separados','3x 1d4+1'],['Poção de cura rolada em segredo do grupo','/gm 2d8+2']]],
  ['🧮 Situações especiais',[['Rerrolar os 1 e 2 do dano (arma poderosa)','2d6r2+4'],['Dado que explode no máximo','3d6!'],['Gerar atributo: 4d6, descarta o menor','4d6d1'],['Arma que nunca causa menos que 4','max(1d8,4)+3'],['Dano reduzido pela RD 5 do alvo','max(2d6+7-5,0)'],['Várias criaturas caídas na armadilha','4x 3d6']]],
  ['💬 Só no chat (gastos, atalhos e macros)',[['Gastar 2 PM sem rolar','/gastar 2pm',1],['Rolar e pagar 1 PV junto','3d6 ; -1 pv',1],['Usar um contador chamado chi','1d20+@luta -1 chi',1],['Criar um atalho de ataque','/def atq = 1d20+@luta ca19 ; Dano: 1d8+@for',1],['Usar o atalho com vantagem','/atq vant',1],['Rodar uma macro da ficha','/m GolpePessoal',1]]]
 ],
 mestre:[
  ['👹 Ataques das ameaças',[['Ogro com tacape','1d20+12 ; Dano: 2d8+10'],['Três goblins atacando de uma vez','3x 1d20+6'],['Dano dos três goblins, um de cada','3x 1d6+2'],['Mordida e duas garras do mesmo monstro','Mordida: 1d20+15 ; 1d20+13 ; 1d20+13 # garras'],['Chefe com ameaça 18 e x3','1d20+17 ca18 x3 ; Dano: 2d6+12'],['Rolagem atrás do escudo','/gm 1d20+14 # Furtividade do assassino']]],
  ['🔥 Perigos e armadilhas',[['Armadilha de lâminas','1d20+10 ; Dano: 4d8'],['Desabamento com metade para quem passar','8d6 # Reflexos CD 20 reduz à metade'],['Metade arredondada para baixo','floor(8d6/2)'],['Fogo contínuo por 3 rodadas','3x 1d6'],['Sopro de dragão que recarrega com 5 ou 6','1d6 # recarrega com 5+']]],
  ['🎲 Iniciativa, sorte e improviso',[['Iniciativa de quatro capangas','4x 1d20+4'],['Qual herói o monstro ataca? (5 jogadores)','1d5'],['Chance de 30% de chover (1 a 30 chove)','d%'],['Quantos bandidos aparecem','1d4+2'],['Sucessos de um grupo de 6 batedores (CD 15+ no dado)','6d20>=15'],['Reação de um NPC: −, 0 ou +','4dF'],['Duração do efeito em rodadas','1d4+1']]],
  ['💰 Tesouro e recompensas',[['Bolsa de moedas','2d6*10 # tibares'],['Gema encontrada','4d4*25'],['Sortear na tabela de 1 a 100','d%']]],
  ['📣 Comandos da mesa',[['Falar só para você','/eu o capitão é o traidor',1],['Sussurro: só o mestre e quem enviou','/gm a porta esconde uma armadilha',1],['Limpar o histórico da mesa inteira','/limparmesa',1],['Ver a ajuda completa','/ajuda',1]]]
 ]};

 /* ---------- fórmulas da Automação: [regra, valor] ---------- */
 const F={jogador:[
  ['❤️ PV e PM',[['1 PV por nível','@nivel'],['2 PM por nível ímpar','2 por nivel impar'],['Carisma somado aos PM','@car'],['1 base e +1 por patamar','1+@patamar']]],
  ['🛡️ Defesa e resistência',[['Presença protetora: Carisma na Defesa','@car'],['RD igual a metade da Constituição','@con/2'],['RD 2 por patamar','2 por patamar'],['Sabedoria nas resistências','@sab']]],
  ['⚔️ Armas',[['Dobro da Força no dano','@for*2'],['Arma que cresce com o patamar','1+@patamar'],['+1 no 1º, 4º, 7º… nível','(@nivel+2)/3'],['Metade do nível no dano','@meio']]]
 ],
 mestre:[
  ['🐾 Parceiros (@pn vai de 1 a 3)',[['Bônus igual ao nível do parceiro','@pn'],['2 de dano por nível de parceiro','@pn*2'],['1 base mais o nível do parceiro','1+@pn']]],
  ['🎁 Bênçãos e itens da campanha',[['Bênção que dá PV: nível + Carisma','@car+@nivel'],['Amuleto: PM igual ao treinamento','@treino'],['Maldição que tira PV por nível','-@nivel'],['1 a cada 3 níveis','@nivel/3'],['Carisma mais o patamar','@car+@patamar']]]
 ]};

 /* ---------- herói de exemplo ---------- */
 let H={quem:'ex',nivel:7,for:3,des:2,con:2,int:1,sab:1,car:2,pn:2};
 const TREINADAS=['luta','pont','perc','refl','fort','vont','inic','acro','atle','dipl','furt','ladi','mist'];
 function exemplo(){
  const n=H.nivel,meio=Math.floor(n/2),treino=n>=15?6:n>=7?4:2,patamar=n>=17?3:n>=11?2:n>=5?1:0;
  const V={nivel:n,meio,treino,patamar,impar:Math.ceil(n/2),par:meio,pn:H.pn,for:H.for,des:H.des,con:H.con,int:H.int,sab:H.sab,car:H.car,def:10+H.des+4,rd:0,cd:10+meio+H.int,pv:12+n*5,pvmax:12+n*5,pm:n*4,pmmax:n*4};
  const at={acro:'des',ades:'car',atle:'for',atua:'car',cava:'des',conh:'int',cura:'sab',dipl:'car',enga:'car',fort:'con',furt:'des',guer:'int',inic:'des',inti:'car',intu:'sab',inve:'int',joga:'car',ladi:'des',luta:'for',mist:'int',nobr:'int',perc:'sab',pilo:'des',pont:'des',refl:'des',reli:'sab',sobr:'sab',vont:'sab'};
  const lista=typeof PER!=='undefined'?PER:[];
  for(const [k,a] of Object.entries(at)){const v=meio+(V[a]||0)+(TREINADAS.includes(k)?treino:0);V[k]=v;const p=lista.find(x=>x[0]===k);if(p)V[semAcento(p[1]).replace(/[^a-z0-9_]/g,'')]=v}
  return V;
 }
 function variaveis(){
  if(H.quem!=='ex'){const f=(FX.fichas||[]).find(x=>String(x.id)===H.quem);if(f){const V=mcVars(f,derive(f));V.pn=H.pn;return V}H.quem='ex'}
  return exemplo();
 }

 /* ---------- rolar aqui (sem mandar para a mesa) ---------- */
 function rolarAqui(texto){
  let t=String(texto||'').trim(),vis='';if(!t)return '';
  const m=t.match(/^\/(gm|s|sussurro|eu|me|pub|todos|r|roll|rolar)\s+(.+)$/i);
  if(m){t=m[2];const c=m[1].toLowerCase();vis=/^(gm|s|sussurro)$/.test(c)?'🔒 Na mesa, só você e o mestre veriam.':/^(eu|me)$/.test(c)?'👁 Na mesa, só você veria.':''}
  else if(/^\//.test(t)||/(^|[\s;])[-−]\s*\d+\s*(pm|pv|chi)\b/i.test(t))return '<p class="apr-err">Este comando gasta recursos ou usa seus atalhos, então só funciona no chat 💬 Mesa.</p>';
  try{
   const V=variaveis(),partes=dxLinha(t,{subst:e=>mcSubst(e,V)});
   return partes.map(p=>`<div class="apr-res ${h(p.cls)}"><div><b>${h(p.titulo)}</b><small>${h(p.formula)}</small><small>${h(p.detalhe)}</small></div><output>${h(p.total)}</output></div>`).join('')+(vis?`<p class="apr-nota">${vis}</p>`:'');
  }catch(e){return `<p class="apr-err">⚠️ ${h(e.message)}</p>`}
 }
 const formula=v=>{try{const V=variaveis();return efVal({},v,V)}catch(e){return '—'}};

 /* ---------- telas ---------- */
 const caixaPapel=()=>`<div class="apr-papel" role="group" aria-label="Para quem">${[['jogador','🧙 Jogador'],['mestre','👑 Mestre']].map(([k,t])=>`<button type="button" data-apr="papel" data-v="${k}" aria-pressed="${E.papel===k}">${t}</button>`).join('')}</div>`;
 function cartao(l,i){
  const feita=!!E.feitas[l.id],ab=E.aberta[E.papel]===l.id,resp=ab&&quizResp[l.id];
  return `<article class="apr-lic${feita?' feita':''}${ab?' ab':''}" data-lic="${l.id}">
   <button type="button" class="apr-cab" data-apr="abrir" data-v="${l.id}" aria-expanded="${ab}"><span class="apr-num">${feita?'✓':i+1}</span><span class="apr-tit"><b>${l.ic} ${h(l.t)}</b><small>${h(l.r)}</small></span><span aria-hidden="true">${ab?'▾':'▸'}</span></button>
   ${ab?`<div class="apr-corpo">
    <ol class="apr-passos">${l.p.map((p,j)=>`<li><label><input type="checkbox" data-apr="passo" data-v="${l.id}:${j}" ${E.feitas[l.id+':'+j]?'checked':''}><span>${h(p)}</span></label></li>`).join('')}</ol>
    ${l.d.length?`<div class="apr-dica"><b>💡 Dicas</b><ul>${l.d.map(d=>`<li>${h(d)}</li>`).join('')}</ul></div>`:''}
    <div class="apr-ir">${l.ir.map((x,j)=>`<button type="button" class="pri" data-apr="ir" data-v="${l.id}:${j}">👉 ${h(x[0])}</button>`).join('')}</div>
    <fieldset class="apr-quiz"><legend>Teste rápido: ${h(l.q.p)}</legend>${l.q.o.map((o,j)=>`<button type="button" data-apr="quiz" data-v="${l.id}:${j}" class="${resp!==undefined?(j===l.q.c?'certa':j===resp?'errada':''):''}">${h(o)}</button>`).join('')}
     ${resp!==undefined?`<p role="status">${resp===l.q.c?'✅ Isso!':'❌ Não foi dessa vez.'} ${h(l.q.e)}</p>`:''}</fieldset>
    <div class="apr-fim"><button type="button" data-apr="feita" data-v="${l.id}">${feita?'↺ Marcar como não feita':'✓ Concluir lição'}</button></div>
   </div>`:''}</article>`;
 }
 const quizResp={};
 function lista(){
  const t=semAcento(E.busca||''),T=L[E.papel];
  const vis=T.map((l,i)=>[l,i]).filter(([l])=>!t||semAcento([l.t,l.r,...l.p,...l.d].join(' ')).includes(t));
  return vis.length?vis.map(([l,i])=>cartao(l,i)).join(''):'<p class="apr-nota">Nenhuma lição com esse termo.</p>';
 }
 function telaAprender(){
  const T=L[E.papel],n=T.filter(l=>E.feitas[l.id]).length,pct=Math.round(100*n/T.length),prox=T.find(l=>!E.feitas[l.id]);
  return `<h2>Aprenda a usar o site</h2><p class="lead">Lições curtas com atalhos que levam você até o lugar certo.</p>${caixaPapel()}
   <div class="apr-prog"><div><b>${n} de ${T.length} lições</b> <span>${pct===100?'🏆 Trilha completa!':''}</span></div><div class="apr-barra" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <div class="apr-ir">${prox?`<button type="button" class="pri" data-apr="continuar" data-v="${prox.id}">▶ ${n?'Continuar':'Começar'}: ${h(prox.t)}</button>`:''}<button type="button" data-apr="zerar">↺ Recomeçar trilha</button></div></div>
   <input type="search" id="apr-busca" class="apr-busca" placeholder="🔎 O que você quer aprender? (ex.: magia, névoa, macro)" value="${h(E.busca)}" aria-label="Procurar lição">
   <div id="apr-lista">${lista()}</div>`;
 }
 function telaComandos(){
  const auto=E.sub==='auto',grupos=(auto?F:C)[E.papel];
  const fichas=(window.FX&&FX.fichas)||(typeof FX!=='undefined'?FX.fichas:[])||[];
  const atr=['for','des','con','int','sab','car'];
  return `<h2>Comandos com exemplos</h2><p class="lead">Toque em ▶ para testar. Nada aqui vai para a mesa nem gasta recursos.</p>${caixaPapel()}
   <div class="apr-papel apr-sub">${[['rolar','🎲 Rolagens'],['auto','⚙️ Fórmulas de automação']].map(([k,t])=>`<button type="button" data-apr="sub" data-v="${k}" aria-pressed="${E.sub===k}">${t}</button>`).join('')}</div>
   <div class="card apr-lab"><h3>${auto?'🧮 Calculadora de fórmulas':'🧪 Laboratório de dados'}</h3>
    <div class="apr-heroi"><label>Personagem<select id="apr-quem"><option value="ex">Herói de exemplo</option>${fichas.map(f=>`<option value="${h(f.id)}" ${H.quem===String(f.id)?'selected':''}>${h(f.nome||'Sem nome')}</option>`).join('')}</select></label>
     ${H.quem==='ex'?`<label>Nível<input type="number" min="1" max="20" data-h="nivel" value="${H.nivel}"></label>${atr.map(a=>`<label>${a[0].toUpperCase()+a.slice(1)}<input type="number" min="-5" max="12" data-h="${a}" value="${H[a]}"></label>`).join('')}`:''}
     ${auto&&E.papel==='mestre'?`<label>Parceiro (@pn)<input type="number" min="1" max="3" data-h="pn" value="${H.pn}"></label>`:''}</div>
    <form id="apr-form" autocomplete="off"><input id="apr-in" type="text" value="${auto?'@nivel/2+@car':'1d20+@luta ca19 ; Dano: 1d8+@for'}" aria-label="${auto?'Fórmula':'Rolagem'}"><button class="pri">${auto?'= Calcular':'▶ Rolar'}</button></form>
    <div id="apr-out" aria-live="polite"></div></div>
   ${auto?`<p class="apr-nota">Variáveis: @nivel @meio @treino @patamar @impar @par @for @des @con @int @sab @car${E.papel==='mestre'?' @pn':''}. O arredondamento é só no resultado final. max, min e floor não funcionam na Automação.</p>`
    :`<p class="apr-nota">Atalhos: ca19 = margem de ameaça · x3 = multiplicador · vant/desv · ; separa rolagens · # comentário · 3x repete (até 20).</p>`}
   ${grupos.map(([nome,itens],g)=>`<section class="apr-grupo"><h3>${h(nome)}</h3><div class="apr-exs">${itens.map(([s,c,soChat],i)=>`<div class="apr-ex"><p>${h(s)}</p><code>${h(c)}</code>${auto?`<strong class="apr-val">= ${h(formula(c))}</strong>`:''}
     <div class="apr-bts">${auto?`<button type="button" data-apr="usar" data-v="${g}:${i}">✎ Experimentar</button>`:soChat?`<button type="button" data-apr="chat" data-v="${g}:${i}">💬 Levar ao chat</button>`:`<button type="button" class="pri" data-apr="rolar" data-v="${g}:${i}">▶ Rolar</button><button type="button" data-apr="chat" data-v="${g}:${i}">💬 Chat</button>`}<button type="button" data-apr="copiar" data-v="${g}:${i}">📋 Copiar</button></div>
     <div class="apr-saida" aria-live="polite"></div></div>`).join('')}</div></section>`).join('')}`;
 }

 /* ---------- montagem ---------- */
 const visao=document.createElement('div');visao.id='ini-visao';while(ini.firstChild)visao.append(ini.firstChild);
 const abas=document.createElement('nav');abas.className='apr-abas';abas.setAttribute('aria-label','Início');
 const ap=document.createElement('div');ap.id='ini-aprender';const cm=document.createElement('div');cm.id='ini-comandos';
 ini.append(abas,visao,ap,cm);
 function desenha(){
  abas.innerHTML=[['visao','🏠 Visão geral'],['aprender','🎓 Aprender'],['comandos','🎲 Comandos']].map(([k,t])=>`<button type="button" data-apr="aba" data-v="${k}" aria-pressed="${E.aba===k}">${t}</button>`).join('');
  visao.hidden=E.aba!=='visao';ap.hidden=E.aba!=='aprender';cm.hidden=E.aba!=='comandos';
  ap.innerHTML=E.aba==='aprender'?telaAprender():'';cm.innerHTML=E.aba==='comandos'?telaComandos():'';
 }
 function abre(aba){E.aba=aba;guarda();go('inicio');desenha();scrollTo(0,0)}

 const exDe=v=>{const [g,i]=v.split(':').map(Number);return (E.sub==='auto'?F:C)[E.papel][g][1][i]};
 ini.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-apr]');if(!b||b.tagName==='INPUT')return;const a=b.dataset.apr,v=b.dataset.v;
  const todas=[...L.jogador,...L.mestre],lic=id=>todas.find(l=>l.id===id);
  const redesenha=()=>{const y=scrollY;guarda();desenha();scrollTo(0,y)};
  if(a==='aba'){E.aba=v;redesenha()}
  else if(a==='papel'){E.papel=v;E.busca='';redesenha()}
  else if(a==='sub'){E.sub=v;redesenha()}
  else if(a==='abrir'){E.aberta[E.papel]=E.aberta[E.papel]===v?null:v;redesenha()}
  else if(a==='continuar'){E.aberta[E.papel]=v;E.busca='';redesenha();q(`[data-lic="${v}"]`)?.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='zerar'){if(!confirm('Apagar o progresso desta trilha?'))return;for(const l of L[E.papel]){delete E.feitas[l.id];l.p.forEach((_,j)=>delete E.feitas[l.id+':'+j]);delete quizResp[l.id]}redesenha()}
  else if(a==='feita'){if(E.feitas[v])delete E.feitas[v];else{E.feitas[v]=1;const T=L[E.papel],p=T.find(l=>!E.feitas[l.id]);E.aberta[E.papel]=p?p.id:v}redesenha()}
  else if(a==='quiz'){const [id,j]=v.split(':');quizResp[id]=+j;redesenha()}
  else if(a==='ir'){const [id,j]=v.split(':');lic(id).ir[+j][1]()}
  else if(a==='rolar'){b.closest('.apr-ex').querySelector('.apr-saida').innerHTML=rolarAqui(exDe(v)[1])}
  else if(a==='chat'){IR.chat(exDe(v)[1])();toast('Comando no chat: aperte Enter para enviar.')}
  else if(a==='usar'){const i=q('#apr-in');i.value=exDe(v)[1];q('#apr-form').requestSubmit();i.scrollIntoView({block:'center',behavior:'smooth'})}
  else if(a==='copiar'){const t=exDe(v)[1];(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copiado')).catch(()=>toast('Não consegui copiar: selecione o texto.'))}
 });
 ini.addEventListener('submit',ev=>{if(ev.target.id!=='apr-form')return;ev.preventDefault();const t=q('#apr-in').value,o=q('#apr-out');
  o.innerHTML=E.sub==='auto'?`<div class="apr-res"><div><b>${h(t)}</b><small>fórmula inválida vale 0</small></div><output>${h(formula(t))}</output></div>`:rolarAqui(t)});
 ini.addEventListener('input',ev=>{if(ev.target.id==='apr-busca'){E.busca=ev.target.value;if(E.busca){const T=L[E.papel],s=semAcento(E.busca),p=T.find(l=>semAcento([l.t,l.r,...l.p,...l.d].join(' ')).includes(s));if(p)E.aberta[E.papel]=p.id}q('#apr-lista').innerHTML=lista()}});
 ini.addEventListener('change',ev=>{const el=ev.target;
  if(el.dataset.apr==='passo'){if(el.checked)E.feitas[el.dataset.v]=1;else delete E.feitas[el.dataset.v];guarda();return}
  if(el.id==='apr-quem'){H.quem=el.value;desenha();return}
  if(el.dataset.h){const k=el.dataset.h,x=parseInt(el.value,10);if(!Number.isFinite(x))return;H[k]=Math.max(+el.min,Math.min(+el.max,x));el.value=H[k];
   cm.querySelectorAll('.apr-ex').forEach(c=>{const s=c.querySelector('.apr-val');if(s)s.textContent='= '+formula(c.querySelector('code').textContent)})}
 });
 desenha();
 window.APRENDER={L,C,F,abre,rolarAqui,formula};
})();
