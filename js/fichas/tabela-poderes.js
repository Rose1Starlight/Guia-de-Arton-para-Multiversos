/* Tabela “Aplicar | Nome | Fonte” da janela de rolagem: bônus simples (valor fixo) dos poderes da ficha.
   Sem condição = já vem marcado; com condição = vem desmarcado. A marcação fica salva na ficha, por rolagem. */
const TABP=(()=>{
 const T={},add=(nomes,...r)=>nomes.split('|').forEach(n=>(T[n]=T[n]||[]).push(...r));
 /* [alvos separados por espaço, valor, condição, filtro de arma] ; alvos: atq dano ame mult ou chave de perícia */
 const arco=/arco/i,fogo=/pistola|mosquete|garrucha|arcabuz|bacamarte|canh|traque/i,espada=/espada|sabre|montante|florete|cimitarra|katana|gládio/i,
  lanca=/azagaia|lança|tridente/i,machado=/machad|martel|marreta|picareta/i,/* arma natural = criada em “+ Arma natural” (w.nat) ou com nome de uma */
  soNatural=w=>!!w.nat||/mordida|garra|chifre|cauda|marrada|casco|pin[çc]a|ferr[ãa]o|tent[áa]culo|\bpresas?\b/i.test(w.n),natural=w=>soNatural(w)||/desarmado/i.test(w.n),corpo=w=>w.sk!='pont';
 add('Armas da Ambição',['atq ame',1,'arma em que é proficiente']);
 add('Armas da Destruição',['dano mult',1,'arma em que é proficiente']);
 add('Foco em Arma',['atq',2,'com a arma escolhida']);
 add('Especialização em Arma',['dano',2,'com a arma escolhida']);
 add('Arma Amada',['dano',2,'com a arma escolhida']);
 add('Arquearia Élfica',['dano',2,'',arco]);
 add('Arsenal das Profundezas',['dano',2,'',lanca],['mult',1,'',lanca]);
 add('Arsenal do Deserto',['dano',2,'',/azagaia|cimitarra|lança/i]);
 add('Mestre do Tridente',['dano',2,'',lanca]);
 add('Pirata Oceânico',['atq',2,'',/azagaia|lança|tridente|arpão/i]);
 add('Atração pela Pólvora',['atq',1,'',fogo],['dano',2,'',fogo]);
 add('Pistoleiro',['dano',2,'',fogo]);
 add('Esgrima Élfica',['atq',1,'',espada]);
 add('Espadachim Divino',['dano ame',1,'',espada]);
 add('Tradição',['atq',2,'',machado]);
 add('Ferreiro Militar',['dano',2,'',/martel|marreta/i]);
 add('Ossos Afiados',['dano',2,'',natural],['inti',2]);
 add('Padeiro',['dano',1,'arma de impacto']);
 add('Sangue Orc',['dano',1,'corpo a corpo ou arremesso']);
 add('Estilo de Arma Longa',['atq',2,'arma alongada',corpo]);
 add('Herança de Werra',['atq',1,'com arma']);
 add('Escolhido de Ragnar',['dano',1]);
 add('Missa: Chamado às Armas',['atq dano',1,'durante a missa']);
 add('Marrada Impressionante',['atq',2,'em investida']);
 add('Mensageiro',['fort refl vont',2]);
 add('Missa: Escudo Divino',['fort refl vont',1,'durante a missa']);
 add('Missa: Mente Abençoada',['cura intu perc reli sobr vont',2,'durante a missa']);
 add('Virtude Paladinesca: Paciência',['fort refl vont luta pont',2,'após meditar (testes de perícia)']);
 add('Esquiva',['refl',2]);add('Escamas Dracônicas',['fort',2]);
 add('Devoção Iluminada',['vont',2]);
 add('Esse Cheiro...',['fort',2]);add('Vigor Brutal',['fort',2]);
 add('Festeiro Feérico',['atua fort',2]);
 add('Presença Arcana',['mist',2]);
 add('Senso de Preservação',['perc refl',2]);
 add('Espreitador',['perc vont',2]);
 add('Faro Aprimorado',['intu inve perc',2],['sobr',5,'para rastrear']);
 add('Dom Artístico',['atua',2]);
 add('Fragrância de Rosas',['dipl',2]);
 add('Predador Sorrateiro',['furt',5]);
 add('Escolhido de Sszzaas',['furt',2]);
 add('Escolhido de Marah',['ades atua dipl',2]);
 add('Entre Dois Mundos',['ades atua dipl enga inti joga',1]);
 add('Herança de Ordine',['intu inve',2]);
 add('Camada de Ingenuidade',['intu vont',-5]);
 add('Nascido nas Estepes',['cava vont',2],['dano',2,'',/arco curto|katana/i]);
 add('Conhecimento das Rochas|Criatura das Profundezas|Habitante das Cavernas',['perc sobr',2,'no subterrâneo']);
 add('Finta Aprimorada',['enga',2,'para fintar']);
 add('Saltador',['atle',10,'para saltar']);
 add('Escapista',['acro',5,'para escapar ou passar']);
 add('Contrabandista',['ladi',5,'para ocultar itens']);
 add('Amigo Especial',['ades',5,'com animais']);
 add('Abraço Gélido',['luta',2,'para agarrar']);
 add('Folião',['ades atua dipl enga inti joga',2,'em festas']);
 add('Portas da Fama',['dipl enga furt',10,'para entrar em lugar proibido']);
 add('Superstição|Insciente',['fort refl vont',5,'contra magia']);
 add('Rejeição Divina',['fort refl vont',5,'contra magia divina']);
 add('Sangue Ofídico|Presentes de Sszzaas',['fort',5,'contra veneno']);
 add('Convencido',['fort refl vont',5,'contra medo ou mental']);

 /* ---- Condição ou gasto fixo. Extras da linha: {pm} = custo por uso · {cena:true} = paga uma vez e fica ativo até desmarcar ---- */
 const dist=w=>w.sk=='pont', desarm=/desarmado/i, disparo=/arco|besta|pistola|mosquete|garrucha|arcabuz|bacamarte|funda|zarabatana|balestra/i;
 const dado=w=>{const m=String(w.dano||'').match(/d(\d+)/);return m?'1d'+m[1]:''};            /* um dado extra da própria arma */
 const attr=(k,min)=>(w,D)=>{const v=D.atr[k];return min?Math.max(min,v):v};
 const letal=f=>(f.pod||[]).some(p=>p.n=='Ataque Furtivo Letal'&&p.on!==false)?'af':'';
 const g=(nome,alvos,v,cond,arma,x)=>nome.split('|').forEach(n=>(T[n]=T[n]||[]).push([alvos,v,cond,arma,x]));
 const PM=n=>({pm:n}), CENA=n=>({pm:n,cena:true});
 /* combate */
 g('Ataque Poderoso','atq',-2,'ataque poderoso',corpo); g('Ataque Poderoso','dano',5,'ataque poderoso',corpo);
 g('Estilo de Duas Armas|Ambidestria (Guerreiro)|Ambidestria (Caçador)','atq',-2,'atacando com duas armas');
 g('Disparo Rápido','atq',-2,'ataque adicional',disparo);
 g('Combate Defensivo','atq',-2,'combate defensivo');
 g('Na Mosca','dano',dado,'',dist,PM(1));
 g('Golpe Poderoso','dano',dado,'corpo a corpo ou arremesso',w=>corpo(w)||arrPont(w),PM(1));
 g('Cascos Poderosos','dano',dado,'com os cascos',desarm,PM(1));
 g('Golpe Imprudente','dano',dado,'no Golpe Relâmpago',desarm);
 g('…Maior a Porrada!','dano','1d8','ao acertar',corpo,PM(1));
 g('Corte Lacerante','dano','1d10','arma de corte',corpo,PM(2));
 g('Briga de Rua','dano','2d6','após fintar',desarm,PM(1));
 g('Bravura Indômita','atq ame',2,'dois ou mais inimigos adjacentes');
 g('Combate Montado','atq dano',2,'montado');
 g('Ginete Altivo','atq cava',2,'montado em cavalo');
 g('Estilo de Arremesso','dano',2,'arma de arremesso');
 g('Estilo de Disparo','dano',attr('des'),'',disparo);
 g('Estilo de Duas Mãos','dano',5,'com as duas mãos',corpo);
 g('Estilo de Uma Arma','atq',2,'uma mão livre',w=>w.sk!='pont'&&!desarm.test(w.n));
 g('Escola Clássica','dano',2,'uma mão livre',corpo);
 g('Escola Ambidestra','refl',2,'com duas armas');
 g('Estilo Clássico','dano',2,'com espada e escudo',espada);
 g('Defesa Armada','fort',2,'arma de duas mãos');
 
 
 g('Derrubar Aprimorado','luta',2,'para derrubar'); g('Desarmar Aprimorado','luta',2,'para desarmar'); g('Quebrar Aprimorado|Quebrar Encanto','luta',2,'para quebrar');
 g('Lutador de Chão','luta',2,'para agarrar ou derrubar'); g('Mão na Boca|Mordida Poderosa|Chassi de Topiaria','luta',2,'para agarrar (Topiaria: ou desarmar)');
 g('Constritor','luta',2,'para agarrar'); g('Constritor','dano',2,'contra criatura agarrada'); g('Linguarudo','luta',2,'para desarmar ou derrubar, com a língua');
 g('Mira Apurada|Tiro de Abate','atq ame',2,'após mirar',dist);
 g('Mobilidade','atq',2,'após se mover 6m');
 g('Liturgia Marcial','atq dano',2,'após a liturgia',corpo);
 g('Ataque Acrobático','atq dano',2,'após salto ou pirueta');
 g('Ponto Fraco','ame',2,'alvo com Marca da Presa'); g('Passos Precisos','ame',2,'em Escaramuça ou Dança da Areia'); g('Auxílio de Mira (Mashin)','ame',2,'',dist,PM(1));
 g('Um Contra Um','atq ame',1,'contra o oponente escolhido',null,CENA(1));
 g('Valentão (Guerreiro)|Valentão (Lutador)','atq dano',2,'alvo caído, desprevenido, flanqueado ou indefeso');
 g('Táticas de Matilha','dano ame',2,'flanqueando');
 g('Impiedoso','atq dano',2,'contra vulneráveis');
 g('Espírito da Alcateia','dano',2,'flanqueando');
 g('Destemor','dano fort refl vont',2,'contra criatura maior');
 g('Oportunista','dano',2,'alvo ferido por outro'); g('Nômade Ferani','dano',2,'contra desprevenidos'); g('Nômade Ferani','fort furt',2);
 g('Passo do Caçador','sobr',2); g('Passo do Caçador','furt',attr('sab')); g('Passo do Caçador','dano','1d6','contra desprevenidos');
 g('Pestes Oportunistas (Kobolds)','dano','1d6','alvo já ferido na rodada');
 g('Inimigo das Trevas','dano','1d6','contra mortos-vivos'); g('Vingança Élfica','dano','1d6','contra goblinoides');
 g('Herança Gélida','dano','1d4','dano de frio');
 g('Alquimista de Batalha','dano',attr('int'),'preparado alquímico ou poção');
 g('Investida Destruidora|Investida Tempestade','dano','2d8','em investida',null,PM(2));
 g('Carga de Cavalaria','dano','2d8','em investida montada');
 g('Investida Imprudente','dano','1d12','em investida (−5 na Defesa)',null,{faz:f=>BRB.imprudente(f)});
 g('Golpe no Joelho','passo ame',1,'contra criatura maior no mesmo espaço',corpo);
 g('Grudar o Cano','passo',1,'alvo adjacente',fogo);
 g('Feroz','dano',2,'corpo a corpo ou arremesso'); g('Feroz','dano',2,'+2 após sofrer dano (total +4)');
 g('Escavador','dano',1,'',/picareta/i); g('Arsenal do Oceano','atq',2,'',/arpão|rede|tridente/i); g('Lanceiro','atq dano',2,'',/lança(?! montada| de justa)/i);
 g('Armas da Selvageria','dano',2,'',soNatural);
 g('Sangue de Ferro','dano',2,'',null,CENA(3));
 g('Fúria Divina','atq dano',2,'',corpo,CENA(2));
 g('Conjurar Arma','atq dano',1,'com a arma conjurada',null,CENA(1));
 g('Espada Solar','dano','1d6','arma de corte (fogo)',corpo,CENA(1));
 g('Adaga Noturna','dano','1d6','arma de perfuração (frio)',null,CENA(1));
 g('Auspício do Crepúsculo','dano','1d6','arma coberta por sombras',null,CENA(1));
 g('Arma Elemental (Mashin)','dano','1d6','arma com a energia',null,CENA(2));
 g('Calor Natural','dano','1d6','fogo',null,CENA(2));
 g('Urro Divino','dano',attr('con',1),'',null,PM(1));
 g('Torre Armada','dano',5,'contra quem errou você',null,PM(1));
 g('Pólvora Sagrada','dano',2,'balas abençoadas',fogo,CENA(2)); g('Pólvora Sagrada','ame',1,'balas abençoadas',fogo);
 /* perícias e resistências */
 const car='ades atua dipl enga inti joga', res='fort refl vont';
 const todas='acro ades atle atua cava conh cura dipl enga fort furt guer inic inti intu inve joga ladi mist nobr perc pilo refl reli sobr vont', tudo=todas+' luta pont';
 g('Beleza Protetora',res,attr('car'),'',null,PM(1));
 g('Jogada Decisiva',todas+' luta pont',(w,D,f)=>f.pexdia&&f.pexdia.jd?0:D.nivel,'1 vez por dia',null,PM(3));
 g('Inimigo dos Deuses',res,5,'contra magia divina');
 g('Kiai Divino','dano',0,'se acertar',corpo,{pm:3,nota:'dano máximo, sem rolar dados'});
 g('Adaptável','inti',2); g('Afinidade com a Tormenta',res,10,'contra a Tormenta'); g('Cria da Tormenta',res,5,'contra lefeu e Tormenta');
 g('Âmago de Escultor',tudo,2,'relacionado a rochas');
 g('Análise Tática','guer',2); g('Ameaça Brutal','inti',5,'assustar quem você feriu');
 g('Atraente|Escolhido de Glórienn',car,2,'contra o alvo certo'); g('Citadino','atua dipl enga inti joga',2); g('Coro Sibilante',car,2,'',null,CENA(1));
 g('Caçador de Ratos',todas,2,'contra criaturas muito menores');
 g('Coragem Aguerrida',todas,2,'com metade dos PV ou menos');
 g('Curandeira Perfeita','cura',2,'com maleta');
 g('Diligente',todas,2,'tarefa concentrada'); g('Engenhoso',todas,2,'com a ferramenta');
 g('Dom da Verdade','intu perc',5,'Percepção: contra Enganação e Furtividade',null,CENA(2)); g('Dom da Vontade','vont',2);
 g('Cocheiro',res,2,'conduzindo um veículo'); g('Comandar',todas,1,'sob suas ordens',null,CENA(1));
 g('Etiqueta','dipl nobr',2); g('Herança de Ramknal','acro enga furt joga ladi',5,'só nas duas perícias escolhidas',null,PM(2));
 g('Herança de Solaris|Herança de Sombria',todas,1,'no período certo'); g('Herança de Solaris|Herança de Sombria',todas,1,'+1 no sol pleno ou escuro total');
 g('Herança de Sora','nobr vont',2); g('Herança de Terápolis','intu vont',2);
 g('Inocência Dissimulada','enga',2); g('Metalurgia Hobgoblin|Calor Natural','ofic',2);
 g('Lobo Solitário|Ladrão de Túmulos',todas,1,'sem aliado perto (Túmulos: +2 contra mortos-vivos)');
 g('Torcida',todas,2,'com a torcida a favor');
 g('Força dos Penhascos','fort',2);
 g('Garras Atrozes','mult',1,'',natural);
 'Aquático|Ártico|Colina|Deserto|Floresta|Montanha|Pântano|Planície|Subterrâneo'.split('|').forEach(x=>g('Terreno associado: '+x,'furt perc mist reli sobr',attr('sab',1),'nesse terreno'));
 g('Faro Predatório','ame',(w,D,f)=>daClasse(f,'Polimorfo')&&nv(f,'Polimorfo')>=7?1:0,'criatura marcada (+2 PM)',null,CENA(4));
 [['fortão',corpo,'fortão, 1/rodada, corpo a corpo'],['atirador',w=>!corpo(w),'atirador, 1/rodada, à distância'],['assassino',null,'Ataque Furtivo do assassino']].forEach(([k,a,c])=>g('Companheiro Animal (Druida)','dano',(w,D,f)=>DRUC.dano(f,k),c,a));
 g('Predador Primal','atq dano',(w,D,f)=>daClasse(f,'Polimorfo')?2:0,'terreno natural: dobra o Faro (marque os dois)');
 g('Gatuno','atle',2); g('Mente Ardilosa','enga intu joga',attr('int',1)); g('Deus da Trapaça','enga',5);
 g('Assassinar','dano',(w,D,f)=>Math.ceil(nv(f,'Ladino')/2)+'d6'+letal(f),'dobra os dados do 1º Ataque Furtivo no alvo analisado',null,PM(3));
 g('Delinquente','passo',1,'arma simples ou improvisada (sem −2 por improvisada)');
 g('Atacar os Olhos','atq',0,'arremesso com arma leve: alvo cego 1 rodada',null,PM(2));
 g('Ataque Surpresa','atq',0,'alvo surpreendido, 1º turno: ação livre',null,PM(3));
 g('Apunhalar Pelas Costas','dano',0,'com Ataque Furtivo: alvo sangrando',null,PM(1));
 g('Investida Rasteira','atq',0,'alvo que sofreu investida: desprevenido e caído');
 g('Predador Primal','dano',0,'forma selvagem: ignora 5 de RD');
 g('Linhagem Kipane: Luz','cava',2); g('Linhagem Kipane: Trevas','furt',2); g('Linhagem Kipane: Trevas',res,2,'contra veneno');
 g('Manha da Cidade','conh inve ladi nobr',attr('sab',1),'em uma comunidade');
 g('Manto Ardiloso','dipl',10,'primeira interação disfarçado');
 g('Mediador da Tempestade','dipl intu',5,'com criaturas da Tormenta');
 g('Olhos do Vigia|Sentidos Aguçados','perc',2);
 g('Pequeno, Mas Não Metade','inti',2); g('Pequeno, Mas Não Metade',res,5,'medo de criatura maior');
 g('Rastreador','sobr',2); g('Tranquilidade dos Lagos','vont',2); g('Liberdade da Pradaria','refl',2);
 g('Sabotagem Corrosiva','ladi',5,'abrir ou sabotar com ácido'); g('Saqueador de Tumbas',res+' inve',5,'contra armadilhas');
 g('Sarado','fort',attr('for')); g('Sombra','furt',2); g('Véu de Toris','furt',5);
 g('Servo','dipl enga',2,'alvo de posição superior');
 g('Selvageria Marcial','guer',2,'se já era treinado');
 g('Vanglória',todas,'1d6','uma vez por cena',null,PM(2));
 g('Virtude Paladinesca: Castidade','intu',5,'perceber blefes');
 g('Irmão da Coragem','vont',2,'se já era imune a medo');
 'Aquático|Área de Tormenta|Ártico|Colina|Deserto|Floresta|Montanha|Pântano|Planície|Subterrâneo|Urbano'.split('|').forEach(t=>g('Terreno favorito: '+t,'acro atle furt perc sobr',attr('sab',1),'no terreno '+t));

 /* ---- Escala com nível, atributo ou PM ----
    nv = nível na classe (ou o total, se a ficha não tiver a classe). {op} = o jogador escolhe quanto gastar:
    cada opção é {pm, v (bônus nesta rolagem), dano (bônus pago no ataque e levado para o dano), rot (rótulo)} */
 const nv=(f,c)=>{const x=(f.classes||[]).find(y=>String(y.n).startsWith(c));return +(x&&x.niv)||(f.classes||[]).reduce((a,y)=>a+(+y.niv||0),0)||1};
 const mais=(n,cada,ini=1)=>Math.max(0,Math.floor((n-ini)/cada));                /* quantos aumentos já liberados */
 const seq=(n,fn)=>Array.from({length:Math.max(0,n)},(_,i)=>fn(i+1,i));
 const OP=(op,x)=>({op,...x});
 /* Ataque Especial: tudo no ataque, tudo no dano ou metade em cada */
 const especial=(f,D,q)=>seq(1+mais(nv(f,'Guerreiro'),4),k=>{const b=4*k,m=b/2;
   return q.tipo=='atq'?[{pm:k,v:b,rot:`+${b} no ataque`},{pm:k,v:0,dano:b,rot:`+${b} no dano`},{pm:k,v:m,dano:m,rot:`+${m} no ataque e +${m} no dano`}]:[{pm:k,v:b,rot:`+${b} no dano`}]}).flat();
 g('Ataque Especial','atq dano',0,'',null,OP(especial));
 /* Arma Sagrada: com a arma preferida da divindade o dado vira d12. O site não sabe qual é a arma de cada deus, então o jogador escolhe a opção. */
 const golpe=(f,D,q)=>{const sagrada=(f.pod||[]).some(p=>p.n=='Arma Sagrada'&&p.on!==false);
  const exp=(f.pod||[]).some(p=>p.n=='Expurgo Sagrado'&&p.on!==false);
  /* Vingador Sagrado (20º nível): custo à metade (antes do desconto do Expurgo) e mais dois dados */
  const ving=(f.pod||[]).some(p=>p.n=='Vingador Sagrado'&&p.on!==false);
  /* Armas da Selvageria: arma natural é a preferida, então o d12 vale sem escolher */
  const pref=q.w&&soNatural(q.w)&&(f.pod||[]).some(p=>p.n=='Armas da Selvageria'&&p.on!==false);
  return (ving?[0,1]:[0]).flatMap(s=>(exp?[0,1]:[0]).flatMap(e=>(sagrada?(pref?['d12']:['d8','d12']):['d8']).flatMap(dado=>seq(1+mais(PAL.nv(f),4),(k,i)=>{const d=(k+e+2*s)+dado,c=D.atr.car,pm=Math.max(0,(s?Math.floor((2+i)/2):2+i)-e-((f.inv||[]).some(x=>x.eq&&x.n=='Vingadora Sagrada')&&(f.classes||[]).some(c=>/^Paladino/.test(c.n))?1:0)),ex=(dado=='d12'?' · arma preferida (Arma Sagrada)':'')+(e?' · abissal ou morto-vivo (Expurgo)':'')+(s?' · Vingador Sagrado':'');
   return q.tipo=='atq'?{pm,v:c,dano:'+'+d,rot:`${c>=0?'+':''}${c} no ataque e +${d} no dano${ex}`}:{pm,v:d,rot:`+${d} no dano${ex}`}}))))};
 /* Arquearia de Outrora: Golpe Divino também com arcos */
 g('Golpe Divino','atq dano',0,'',null,OP((f,D,q)=>!q.w||corpo(q.w)||(arco.test(q.w.n)&&(f.pod||[]).some(p=>p.n=='Arquearia de Outrora'&&p.on!==false))?golpe(f,D,q):[]));
 g('Ataque Furtivo','dano',(w,D,f)=>Math.ceil(nv(f,'Ladino')/2)+(((f.inv||[]).find(i=>i.id==w.id)||{}).enc||[]).reduce((d,n)=>/^Assassina/.test(n)?'d8':d,'d6')+letal(f),'alvo desprevenido ou flanqueado, 1/rodada');
 /* Fúria Titânica (20º nível) dobra o bônus, sem mudar o custo */
 /* Engenhosidade (inventor, alquimista, kliren): +Int em teste de perícia (inclusive Ofício), nunca em ataque.
    Quem a recebe duas vezes paga 1 PM a menos e vê uma linha só. Golpe de Gênio: usa duas vezes no mesmo teste. */
 const ENG=['Engenhosidade (Inventor)','Engenhosidade','Engenhosidade (Kliren)'];
 ENG.forEach(nome=>g(nome,'acro ades atle atua cava conh cura dipl enga fort furt guer inic inti intu inve joga ladi mist nobr perc pilo refl reli sobr vont ofic',0,'',null,OP((f,D)=>{
  const tem=ENG.filter(n=>(f.pod||[]).some(p=>p.n==n&&p.on!==false)),int=D.atr.int;
  if(tem[0]!=nome||!(int>0))return[];
  const pm=tem.length>1?1:2,ops=[{pm,v:int,rot:'+'+int+' (Int)'}];
  if((f.pod||[]).some(p=>p.n=='Golpe de Gênio'&&p.on!==false))ops.push({pm:2*pm,v:2*int,rot:'+'+2*int+' (Golpe de Gênio, 1×/aventura)'});
  return ops})));
 g('Fúria','atq dano',0,'',corpo,OP((f,D,q)=>{const x=(f.pod||[]).some(p=>p.n=='Fúria Titânica'&&p.on!==false)?2:1;
   return seq(1+mais(BRB.nv(f),5),(k,i)=>({pm:2+i-BRB.desconto(f,q&&q.w),v:x*(2+i),rot:'+'+x*(2+i)}))},{cena:true}));
 /* ---- Bárbaro e variantes ---- */
 const arrPont=w=>w.sk=='pont'&&/azagaia|adaga|machadinha|arpão|lança(?! montada| de justa)|tridente|dardo|rede|boleadeira|shuriken|chakram/i.test(w.n);
 g('Fúria','atq dano',0,'',arrPont,OP((f)=>{if(!(f.pod||[]).some(p=>p.n=='Fúria da Savana'&&p.on!==false))return [];const x=(f.pod||[]).some(p=>p.n=='Fúria Titânica'&&p.on!==false)?2:1;
   return seq(1+mais(BRB.nv(f),5),(k,i)=>({pm:2+i-BRB.desconto(f),v:x*(2+i),rot:'+'+x*(2+i)}))},{cena:true}));
 g('Força Indomável','atle atrfor',(w,D)=>D.nivel,'',null,PM(1));
 g('Alma Inabalável',res,(w,D,f,q)=>q.sk&&D.sk.inti&&D.sk[q.sk]?Math.max(0,D.sk.inti.tot-D.sk[q.sk].tot):0,'Intimidação no lugar da resistência',null,PM(1));
 g('Campeão Espiritual|Campeão Espiritual (Antigo)','atq dano',attr('sab'),'em fúria (Sabedoria)',corpo,CENA(3));
 g('Conexão Espiritual','dano',(w,D,f)=>BRB.conexao(f),'',corpo);
 g('Beberrão Selvagem','dano',(w,D,f)=>(BRB.bebida(f)||{}).d||0,'gasta 1 carga do preparado',corpo,{so:f=>!!BRB.bebida(f),faz:f=>BRB.bebeu(f),nota:f=>{const b=BRB.bebida(f);return b?`${b.n}, ${b.c} carga(s)`:''}});
 g('Tesão Furioso','atq dano',(w,D,f)=>+f.brbTes||0,'',null);
 g('Invocar os Ancestrais','atq',0,'1/rodada, ao agredir',corpo,{nota:'gasta 1 ancestral: um ataque adicional',faz:f=>BRB.ancestral(f)});
 /* ---- gatilhos: marcar a linha executa o efeito quando a rolagem sai ---- */
 const emFuria={so:f=>BRB.ativa(f)};
 g('Sede Sanguinária','dano',0,'este golpe foi crítico ou derrubou o alvo',null,{...emFuria,nota:'recupera 10 PV e 2 PM',faz:f=>BRB.sede(f)});
 g('Brado Vitorioso','dano',0,'este golpe foi crítico ou derrubou o alvo',null,{...emFuria,nota:'um brado como ação livre (escolha na ficha)'});
 g('Impulso Morticida','dano',0,'este crítico derrubou o alvo, 1/rodada',null,{...emFuria,nota:'mova metade do deslocamento e agrida outro (ação livre)'});
 g('Kar En Tuk','dano',0,'crítico com corte ou perfuração',corpo,{nota:'o alvo fica sangrando'});
 g('Frenesi','atq',0,'em fúria, ao agredir, 1/rodada',w=>corpo(w)||arrPont(w),{...emFuria,nota:'depois deste, ataque adicional (2 PM) em Ações extras'});
 g('Revide','atq',0,'revidando um ataque corpo a corpo, 1/rodada',corpo,{...emFuria,pm:2,nota:'ataque de reação'});
 g('Duelo','atq dano',0,'contra o oponente do duelo',null,{so:f=>!(f.pod||[]).some(p=>p.n=='Cavaleiro Bandido'&&p.on!==false),op:(f)=>seq(1+((f.classes||[]).some(c=>/^Duelista/.test(c.n))?Math.floor(nv(f,'Duelista')/5):mais(nv(f,'Cavaleiro'),5,2)),(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),cena:true});
 const MARCA=['1d4','1d8','1d12','2d8','2d10'];                                   /* tabela do caçador (livro básico) */
 g('Marca da Presa','dano',0,'contra a presa marcada',null,OP((f)=>seq(CAC.maxM(f),(k,i)=>({pm:k,v:MARCA[i],rot:'+'+MARCA[i]})),{cena:true}));
 /* no dano só com Inspiração Marcial; é a mesma linha “da cena”, então o PM é pago uma vez só */
 g('Inspiração',todas+' luta pont dano',0,'música do bardo',null,OP((f,D,q)=>q.tipo=='dano'&&!(f.pod||[]).some(p=>p.n=='Inspiração Marcial'&&p.on!==false)?[]
   :seq(1+mais(nv(f,'Bardo'),4),(k,i)=>({pm:Math.max(0,2+2*i-(BRD.inst(f)=='Cornamusa de Doherimm'?1:0)),v:1+i,rot:'+'+(1+i)})),{cena:true}));
 /* ---- distinções e poderes que faltavam ---- */
 /* maior círculo: Teurgia ou a melhor classe conjuradora; sem classe conjuradora, vale o do nível (como na janela de magia) */
 const maxCirc=(f,D)=>{const t=typeof teuLim=='function'?teuLim(f,D,null):null;if(t)return t.circ;
  const L=(f.classes||[]).filter(c=>/arcanista|bardo|cl[ée]rigo|druida|necromante|frade/i.test(c.n)).map(c=>(/bardo|druida/i.test(c.n)?[1,6,10,14]:[1,5,9,13,17]).filter(n=>(+c.niv||0)>=n).length);
  return L.length?Math.max(...L):circMax(D.nivel)};
 /* poderes da distinção na ficha (sem contar a marca) */
 const dstQtd=(f,nome)=>{const p=(f.pod||[]).find(x=>x.t=='distincao'&&x.n==nome);return p?(f.pod||[]).filter(x=>x.t=='distincao'&&x.dst==p.dst&&!x.mk).length:1};
 g('Ataque Corrupto','dano',(w,D,f)=>(1+Math.floor((dstQtd(f,'Ataque Corrupto')-1)/2))+'d6','');
 g('Lâminas Feéricas','dano',(w,D,f)=>maxCirc(f,D),'',/espada longa|florete/i);
 g('Lâminas Feéricas','ame',(w,D,f)=>Math.floor(dstQtd(f,'Lâminas Feéricas')/2),'',/espada longa|florete/i);
 g('Fogo e Aço','atq dano',0,'após lançar uma magia, até o fim do próximo turno',null,OP((f,D)=>seq(maxCirc(f,D),k=>({pm:0,v:k,rot:`+${k} (magia de ${k}º círculo)`}))));
 g('Gritar Ordens',todas+' luta pont',0,'vale para os aliados; marque se o mestre contar você',null,OP((f,D)=>seq(D.atr.car,k=>({pm:k,v:k,rot:'+'+k}))));
 g('Baluarte',res,0,'até o próximo turno (Defesa à parte)',null,OP((f)=>{const n=nv(f,'Cavaleiro');return seq(1+mais(n,4),k=>k).flatMap(k=>[['',0],...(n>=7?[[' · aliados adjacentes',2]]:[]),...(n>=15?[[' · aliados em alcance curto',5]]:[])].map(([t,x])=>({pm:k+x,v:2*k,rot:'+'+2*k+t})))}));
 g('Audácia',todas,attr('car'),'',null,PM(2));
 g('Orgulho',todas,0,'',null,OP((f,D)=>{const ld=(f.pod||[]).some(p=>p.n=='Linhagem Distinta'&&p.on!==false),pm=k=>ld?Math.max(1,k-1):k,L=seq(D.atr.car,k=>({pm:pm(k),v:2*k,rot:'+'+2*k}));
  return ld?[...L,...seq(D.atr.car,k=>({pm:pm(k)+5,v:4*k,rot:'+'+4*k+' dobrado (1/cena, role 2 e use o melhor)'}))]:L}));
 /* ---- vantagem (vant), ignorar RD (ig: pontos ou 'toda') e rerrolar os dados da arma (rr: até que face) ---- */
 g('Concentração de Combate','atq luta pont',0,'magia ativa',null,{vant:1});
 g('Orientação',todas+' luta pont',0,'magia em você: próximo teste de perícia',null,{vant:1});
 g('Punhos de Adamante','dano',0,'',w=>w.id=='des'||w.arrDes||desarm.test(w.n),{ig:10});
 g('Romper Resistências','dano',0,'junto com o Ataque Especial',null,{pm:1,ig:10});
 g('Golpe Demolidor','dano',0,'quebrando ou atacando um objeto',null,{pm:2,ig:'toda'});
 g('Destruidor (Bárbaro)','dano',0,'arma corpo a corpo de duas mãos',w=>corpo(w)&&w.id!='des',{rr:2});
 /* ---- troca de atributo ou perícia: a linha soma a diferença (some quando não melhora) ---- */
 const itemArma=(f,w)=>w.id=='des'?{datr:'for',...f.desarm}:(f.inv||[]).find(i=>i.id==w.id)||(f.natural||[]).find(i=>i.id==w.id)||{};
 const desTrocada=(f,D,w)=>typeof rxLeve=='function'&&rxLeve(itemArma(f,w),w.sk,D.atr,f)>0;   /* regra de armas leves já trocou For por Des */
 const troca=(novo,w,D,f,dano)=>{const it=itemArma(f,w),datr=it.datr===undefined?'for':it.datr,l=desTrocada(f,D,w);
  if(dano&&!l&&datr!='for'&&!(w.nat&&datr))return 0;
  /* armas naturais podem ter outro atributo escolhido: a diferença é contada a partir dele */
  const base=dano?(w.nat&&datr?datr:'for'):it.aatr||(w.sk!='pont'?'for':'des');
  return Math.max(0,D.atr[novo]-D.atr[l&&!it.aatr?'des':base])};
 g('Acuidade com Arma','atq',(w,D,f)=>w.sk=='pont'?0:pelaArte('des',w,D,f),'Des no lugar de For: arma leve ou de arremesso');
 g('Acuidade com Arma','dano',(w,D,f)=>pelaArte('des',w,D,f,true),'Des no lugar de For: arma leve ou de arremesso');
 g('Armeiro','atq',(w,D,f)=>pelaArte('int',w,D,f),'Int no lugar do atributo (não some com outra troca)',corpo);
 g('Armeiro','dano',(w,D,f)=>pelaArte('int',w,D,f,true),'Int no lugar do atributo (não some com outra troca)',corpo);
 g('Balística','atq',(w,D)=>Math.max(0,D.atr.int-D.atr.des),'Int no lugar de Des',dist);
 g('Balística','dano',(w,D,f)=>(f.pod||[]).some(p=>p.n=='Estilo de Disparo'&&p.on!==false)?Math.max(0,D.atr.int-D.atr.des):0,'Int no lugar de Des (Estilo de Disparo)',w=>disparo.test(w.n));
 g('Arremesso Potente','atq',(w,D)=>Math.max(0,D.atr.for-D.atr.des),'For no lugar de Des: arma de arremesso',dist);
 g('Fé Guerreira',todas,(w,D,f,q)=>q.sk&&q.sk!='guer'&&D.sk.guer&&D.sk[q.sk]?Math.max(0,D.sk.guer.tot-D.sk[q.sk].tot):0,'em combate: teste de Guerra no lugar desta perícia',null,PM(2));
 g('Audácia','atq',attr('car'),'sob o efeito do Grogue rubro',null,PM(2));
 /* +2 por PM em perícias: a lista de perícias de cada um é conferida por quem joga */
 g('Erudição|Charme',todas,0,'só nas perícias do poder',null,OP(()=>seq(5,k=>({pm:k,v:2*k,rot:'+'+2*k}))));
 g('Combate Elemental','dano',0,'até o círculo máximo de magia',null,OP(()=>seq(5,k=>({pm:k,v:k+'d6',rot:'+'+k+'d6'}))));
 g('Ajuste de Mira|Pedra de Amolar','dano',0,'com a arma preparada',null,OP(()=>seq(5,k=>({pm:k,v:k,rot:'+'+k})),{cena:true}));
 g('Especialista',todas,(w,D)=>D.treino,'perícia escolhida e treinada',null,PM(1));
 /* crescem sozinhos com nível ou atributo */
 g('Instinto Selvagem','dano perc refl',(w,D,f)=>{const n=BRB.nv(f);return n<3?0:1+mais(n,6,3)},'');
 g('Arqueiro (Caçador)','dano',(w,D,f)=>Math.min(D.atr.sab,nv(f,'Caçador')),'',dist);
 g('Arqueiro (Guerreiro)','dano',(w,D,f)=>Math.min(D.atr.sab,nv(f,'Guerreiro')),'',dist);
 g('Esgrimista (Bucaneiro)','dano',(w,D,f)=>Math.min(D.atr.int,nv(f,'Bucaneiro')),'arma leve ou ágil',corpo);
 g('Esgrimista (Guerreiro)','dano',(w,D,f)=>Math.min(D.atr.int,nv(f,'Guerreiro')),'arma leve ou ágil',corpo);
 g('Trincado','dano',attr('con'),'',desarm);
 g('Aquecimento','atq',(w,D,f)=>Math.min(D.atr.con,LUT.nv(f)),'após aquecer',desarm,{auto:f=>!!LUT.cena(f,'lutAquec')});
 /* Lutador */
 const porPM=max=>OP((f,D)=>seq(Math.max(0,max(D)),k=>({pm:k,v:2*k,rot:'+'+2*k})));
 g('Caminho Suave','atq luta',0,'manobra com ataque desarmado',desarm,porPM(D=>D.atr.sab));
 g('Façanha Atlética',todas+' luta pont',0,'teste de perícia',null,porPM(D=>D.atr.for));
 g('Corpo Fechado','fort refl vont',attr('con'),'teste de resistência',null,PM(1));
 g('Língua dos Becos',car,(w,D)=>Math.max(0,D.atr.for-D.atr.car),'For no lugar de Car',null,PM(1));
 g('Invencível',car,attr('for'),'soma Força',null,PM(2));
 g('Cabeçada','atq',0,'1/cena por alvo',desarm,{pm:2,nota:'alvo desprevenido contra este ataque'});
 g('Golpe Baixo','atq',0,'',desarm,{pm:2,nota:f=>`se acertar: Fortitude CD ${10+derive(f).meio+derive(f).atr.for} ou atordoado 1 rodada`});
 g('Rasteira','atq',0,'alvo até uma categoria maior',desarm,{pm:2,nota:'se acertar, o alvo fica caído'});
 g('Trocação Tumultuosa','atq',0,'ao agredir',desarm,{pm:2,nota:'compare com a Defesa de todos os adjacentes, inclusive aliados'});
 g('Combinação: Boca do Estômago','dano',(w,D,f)=>LUT.combo(f),'golpe debilitante',null,{pm:1,nota:'alvo enjoado'});
 g('Combinação: Chute Circular','dano',(w,D,f)=>LUT.combo(f)?LUT.combo(f)+'d6':0,'golpe giratório',null,{pm:2,nota:'manobra empurrar livre'});
 g('Combinação: Chute no Joelho','atq',0,'chute baixo',null,{pm:1,nota:f=>`alvo lento e −${LUT.combo(f)} em ataque e dano`});
 g('Combinação: Quebra-guarda','atq',(w,D,f)=>LUT.combo(f),'supera defesas',null,{pm:1,nota:'sem redução de dano; alvo vulnerável'});
 g('Combinação: Um-Dois','atq',0,'flanqueia sozinho',null,{pm:1,nota:f=>`se acertar: +${LUT.combo(f)} na Defesa`});
 g('Combinação: Técnica de Sacrifício','atq',0,'projeção',null,{pm:1,nota:f=>`agarrar com +${LUT.combo(f)}; ambos caídos`});
 g('Explorador','acro atle furt perc sobr',attr('sab',1),'no terreno escolhido');
 /* dados extras e bônus de situação */
 g('Escaramuça','dano','1d8','após mover 6m'); g('Escaramuça','refl',2,'após mover 6m');
 g('Escaramuça Superior','dano','1d12','no lugar da Escaramuça'); g('Escaramuça Superior','refl',5,'no lugar da Escaramuça');
 g('Executor','dano','1d6','alvo com menos da metade dos PV');
 g('Matador de Monstros','dano','1d10','criatura Grande ou maior');
 g('Fúria Elemental','dano','1d12','em fúria',null,{nota:f=>BRB.elemNome(f)});
 g('Último Sangue','dano',dado,'contra criatura sangrando');
 g('Enigma do Aço','atq',5,'com arma mundana'); g('Enigma do Aço','dano',w=>{const d=dado(w);return d?'2'+d.slice(1):''},'com arma mundana');
 g('Talho Tenebroso','dano','1d8','arma de corte',corpo,{pm:1,mx:'Talho Tenebroso'});
 g('Investida Sagrada','dano','1d8','em investida montada',null,PM(1));
 g('Inexpugnável',res,2,'com armadura pesada'); g('Herói do Povo',res,2);
 g('Armas da Cavalaria','atq dano',2,'',/espada longa|bastarda|montada|justa|maça|alabarda|escudo/i);


 /* ---- bônus diretos que faltavam ---- */
 g('Golpe Cruel','ame',1,'',desarm); g('Golpe Violento','mult',1,'',desarm);
 g('Dançar nas Cordas','atq dano',5,'no lugar do Ataque Acrobático');
 g('Julgamento Divino: Vindicação','atq',0,'contra o inimigo julgado',null,OP((f)=>seq(1+Math.floor(PAL.nv(f)/5),(k,i)=>({pm:2+i,v:1+i,rot:'+'+(1+i)+' no ataque'})),{cena:true,outro:-5}));
 g('Julgamento Divino: Vindicação','dano',0,'contra o inimigo julgado',null,OP((f)=>seq(1+Math.floor(PAL.nv(f)/5),k=>({pm:1+k,v:k+'d8',rot:'+'+k+'d8 no dano'})),{cena:true,outro:-5}));
 g('Precisão Assassina','dano',0,'com Assassinar: +1 por 6 m de distância',null,OP((f)=>seq(Math.max(1,nv(f,'Ladino')),k=>({pm:0,v:1+k,rot:'+'+(1+k)}))));
 g('Luz Purificadora','dano',0,'com Golpe Divino: dano vira luz e ignora 10 de RD',corpo,PM(1));
 g('Fulgor Ardente','dano',0,'com Golpe Divino: o dano extra atinge inimigos a 6m do alvo',corpo,PM(1));
 g('Investida Sagrada','dano','1d8','investida montada',corpo,PM(1));
 g('Sacrifício','dano',(w,D)=>pat(D)+'d10','1/rodada; desconte 5 PV por patamar',corpo);
 /* Mitos de Arton */
 g('Julgamento Divino: Culpa','dano',0,'contra o marcado, se desonrado, corrupto ou vilão',null,OP(()=>seq(5,k=>({pm:2,v:k+'d12',rot:'+'+k+'d12 psíquico'+(k>1?' (acumulado '+k+'×)':'')})),{cena:true}));
 g('Julgamento Divino: Pureza','dano',0,'contra espíritos e mortos-vivos (luz)',null,OP((f)=>['1d4','1d6','1d8','1d10','1d12'].slice(0,1+mais(PAL.nv(f),4)).map((d,i)=>({pm:2+i,v:d,rot:'+'+d+' de luz'})),{cena:true}));
 g('Verdugo da Morte','dano',dado,'arma de corte, alvo sangrando ou morto-vivo, 1/rodada',corpo,PM(1));
 g('Julgamento Divino: Coragem','atq',2,'contra o inimigo de maior ND',null,CENA(2));
 g('Ladainha de Combate','atq dano',0,'dentro da aura',null,OP((f)=>{const L=seq(1+mais(PAL.nv(f),4),(k,i)=>({pm:2+2*i,v:1+i,rot:'+'+(1+i)}));
  if(!(f.pod||[]).some(p=>p.n=='Vingador Santificado'&&p.on!==false))return L;   /* +5 PM: bônus em dobro */
  return [...L,...L.map(o=>({pm:o.pm+5,v:2*o.v,rot:'+'+2*o.v+' (Vingador Santificado)'}))]},{cena:true}));
 g('Ladainha de Combate','dano',(w,D,f)=>PAL.nv(f)>=5?'1d8':0,'luz: contra criatura maligna ou devoto de energia negativa');
 g('Vaso do Espírito',res,attr('car'),'',null,PM(1));
 /* julgamentos e efeitos sem bônus numérico: a linha cobra o PM e anota o efeito */
 g('Julgamento Divino: Salvação','dano',0,'contra o inimigo julgado',corpo,{pm:2,cena:true,nota:'recupera 5 PV ao acertar'});
 g('Julgamento Divino: Iluminação','dano',0,'contra o inimigo julgado',corpo,{nota:'ao acertar, recebe 2 PM temporários'});
 g('Julgamento Divino: Retribuição','atq',0,'revidando quem causou dano em você',corpo,{pm:2,nota:'ataque de reação'});
 g('Julgamento Divino: Autoridade','dipl',0,'para dar um comando',null,{pm:1,nota:'oposto à Vontade do alvo, 1/cena'});
 g('Fulgor Divino','dano',0,'se tiver usado Golpe Divino',corpo,{nota:'inimigos em alcance curto ficam ofuscados'});
 g('Rajada Divina','dano',0,'com Golpe Divino e Luz Purificadora',corpo,{pm:1,nota:'alcance curto'});
 g('Aura Antimagia',res,0,'aura ativa, contra magia',null,{nota:'pode rolar novamente'});
 g('Bênção da Justiça: Égide Sagrada',res,0,'contra magia, com a égide ativa',null,OP((f)=>PAL.nv(f)>=11?[{pm:5,v:0,rot:'rolar novamente (se for o único alvo e passar, reverte a magia)'}]:[]));
 /* Mestre das Posturas: assumir qualquer postura custa 1 PM a menos */
 const mp=f=>(f.pod||[]).some(p=>p.n=='Mestre das Posturas'&&p.on!==false)?1:0;
 g('Postura de Combate: Aríete Implacável','atq',0,'em investida',null,OP((f)=>seq(4,(k,i)=>({pm:2+2*i-mp(f),v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Postura de Combate: Aríete Implacável','dano','2d8','investida contra construto ou objeto',corpo);
 g('Postura de Combate: Armamento Pesado','dano fort',0,'arma de duas mãos',null,OP((f)=>seq(4,(k,i)=>({pm:2+i-mp(f),v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Postura de Combate: Quebra-Magia',res,0,'contra magia',null,OP((f)=>seq(4,(k,i)=>({pm:2+i-mp(f),v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Postura de Combate: Torre Inabalável','refl vont',0,'postura ativa',null,{so:f=>CAV.ativo(f,'Postura de Combate: Torre Inabalável'),auto:true,nota:'pode testar Fortitude no lugar'});
 g('Solidez (Cavaleiro)',res,(w,D)=>(D.escs||[]).reduce((a,x)=>a+(+x.def||0),0),'');
 /* Cavaleiro: linhas novas */
 g('Grão-Mestre','dano',w=>{const d=dado(w);return d?'2'+d.slice(1):''},'contra o alvo do Duelo ou em investida');
 g('Investida Defensiva','atq',0,'em investida',corpo,{nota:'sem −2 na Defesa; não ativa reações'});
 g('Duelo Irrecusável','atq',0,'duelo ativo',null,{so:f=>!!CAV.duelo(f),nota:'o alvo sofre penalidade contra seus aliados igual ao bônus do duelo'});
 g('Postura de Combate: Armamento Pesado','atq',0,'empurrar ao acertar',corpo,{so:f=>CAV.ativo(f,'Postura de Combate: Armamento Pesado'),nota:'empurra o alvo 1,5m'});
 g('Resoluto',res,5,'refazer teste contra uma condição',null,PM(1));
 g('Inércia do Aço','dano',0,'se acertar com arma de duas mãos',corpo,{pm:3,nota:'metade do dano em cada inimigo adjacente ao alvo'});
 g('Cavaleiro Bandido','dano',(w,D,f)=>(f.pod||[]).some(p=>p.n=='Ataque Furtivo'&&p.on!==false)?0:Math.ceil(nv(f,'Cavaleiro')/2)+'d6','alvo desprevenido ou flanqueado, 1/rodada');
 g('Golpe Elemental','dano',0,'sob Inspiração, ao acertar',corpo,OP((f)=>seq(1+Math.floor(nv(f,'Bardo')/4),k=>({pm:k,v:k+'d6',rot:'+'+k+'d6'}))));
 g('Dança Marcial','acro enga',0,'Enganação: para fintar',null,OP((f)=>seq(1+mais(LUT.nv(f),5),(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Truques de Capa','refl vont '+car,5,'com a capa',null,PM(2));
 g('Sacrifício','dano',0,'gaste o PV na ficha à mão',corpo,OP(()=>seq(4,k=>({pm:0,v:k+'d10',rot:'+'+k+'d10, perde '+5*k+' PV'}))));
 /* ---- acumulam: o contador diz quantas vezes; bônus = vezes × por, até o limite ---- */
 const AC=(por,lim,x)=>({acum:{por,lim},...x});
 g('Sanguinário','dano',0,'10+ de dano causado',null,AC(1,(f,D)=>D.atr.for));
 g('Sequência de Golpes','atq dano',0,'mesmo alvo neste turno',corpo,AC(1,(f,D)=>D.atr.for));
 g('Sucesso Atrai Sucesso','dano',0,'acertos críticos',null,AC(2,(f,D)=>D.atr.car,{pm:2}));
 g('Sangue dos Inimigos','atq dano',0,'em fúria: críticos e quedas',null,AC(1,f=>BRB.nv(f)));
 g('Até Acertar','atq dano',0,'erros no mesmo oponente',desarm,AC(2,()=>99));
 g('Estudar o Adversário','atq',0,'erros no mesmo alvo',null,AC(2,()=>99));
 g('Sequência Especial','atq dano',0,'armas diferentes (limite maior: linha manual)',null,AC(1,()=>2,{pm:2}));
 g('Sequência Destruidora','dano',0,'ataques certos, só no último',null,AC(4,()=>99,{pm:2}));
 g('Voadora','dano',0,'cada 3m até o oponente',desarm,AC(1,f=>LUT.nv(f),{dado:'d6',pm:2,uso:true}));

 /* ---- 2ª leva: poderes do catálogo que entram numa rolagem ---- */
 /* “a cada dois outros poderes da Tormenta”: base + metade dos outros */
 const torm=(w,D,f)=>1+Math.floor(Math.max(0,(f.pod||[]).filter(p=>p.s=='Tormenta').length-1)/2);
 /* “soma seu <atributo>”: não soma de novo se a perícia já usa esse atributo (principal ou extra “+”) */
 const soma=k=>(w,D,f,q)=>{const st=(f.per||{})[q.sk]||{},s=D.sk&&D.sk[q.sk];
   return (st.at||(s&&s.at))==k||(st.ax||[]).includes(k)?0:D.atr[k]};
 const esc4=(c,base,cada,ini)=>(w,D,f)=>base+mais(nv(f,c),cada,ini);
 const duelo=esc4('Cavaleiro',2,5,2);
 const ladino='acro ades atua cava conh dipl enga furt joga ladi ofic';
 const leve=w=>w.sk!='pont';
 const racial=/mordida|garra|chifre|cauda|marrada|asa|gavinha|casco/i;

 /* ataque, dano, ameaça, multiplicador e passo */
 g('Precisão Letal','ame',1,'');
 g('Ataque Preciso','ame mult',1,'uma mão livre (margem +2 no total)',corpo); g('Ataque Preciso','ame',1,'uma mão livre',corpo);
 g('Tradição de Samurai','ame',1,'',/katana/i);
 g('Cano Raiado','ame',1,'arma feita por você',disparo);
 g('Interrogador','ame',1,'alvo ferido');
 g('Precisão Furtiva','ame',2,'alvo desprevenido ou flanqueado');
 g('Mestre Caçador','ame',2,'contra a presa marcada',null,CENA(5));
 g('En Garde','ame',2,'arma leve ou ágil',leve,CENA(1));
 g('Touché','ame',5,'após se aproximar, arma leve ou ágil',leve,PM(2)); g('Touché','passo',1,'junto com o Touché',leve);
 g('Saque Celestial','atq',2,'sacou e atacou no mesmo turno',corpo,PM(1)); g('Saque Celestial','passo',2,'sacou e atacou no mesmo turno',corpo);
 g('Primeiro Sangue','atq passo',2,'1ª rodada do combate');
 g('Campeão','passo',1,'');
 g('Fúria Bestial','passo',2,'em fúria',natural); g('Fúria Bestial','mult',1,'em fúria',natural);
 g('Fúria Natural','passo ame',1,'em fúria',racial);
 g('Arma Natural Aprimorada','passo ame',1,'na arma natural escolhida',racial);
 g('Machado de Pedra','atq dano',1,'arma natural, desarmado ou da lista');
 g('Ushultt','atq dano',2,'ushultt em alcance curto'); g('Ushultt','atq dano',1,'ushultt também é duyshidakk');
 g('Magificação','atq dano',esc4('Magimarcialista',2,5,0),'com carga arcana e marcial',null,{so:f=>BRD.magificado(f),auto:true});
 g('Paixão: Lealdade','atq dano',duelo,'Paixão evocada',null,{so:f=>!!(f.cavAt||{}).Lealdade,auto:true});
 g('Truque: Táticas de Matilha','atq dano',2,'flanqueando com o melhor amigo');
 g('Oficina de Campo','atq',1,'arma com manutenção feita');
 g('Encontrar Fraqueza','atq',2,'contra armadura ou construto analisado',null,CENA(2));
 g('Mascote: Minivaca','atq',1,''); g('Mascote: Minivaca','atq',1,'em investida');
 g('Combinação: Esquiva Técnica','atq',5,'após evitar o ataque',desarm);
 g('Empunhadura Rubra','luta',torm,'',null,CENA(1));
 g('Visco Rubro','dano',torm,'',corpo,CENA(1));
 g('Escudeiro','dano',1,'');
 g('Ferramentas da Guerra','dano',2,'arma abençoada');
 g('Ao Sabor do Destino','dano',(w,D)=>D.nivel>=18?3:D.nivel>=13?2:D.nivel>=8?1:0,'sem usar itens mágicos');
 g('Direcionamento Marcial','dano',attr('car'),'ataque direcionado');
 g('Introdução Calorosa','dano',2,'declarou ligação pessoal');
 g('Montaria Corajosa','dano','1d6','montado',corpo);
 g('Mascote: Águia Real','dano','1d6','1/rodada');
 g('Aura Vingadora','dano','1d6','aura ativa, 1/rodada (luz)',corpo,{auto:f=>PAL.aura(f)});
 g('Imolação Sagrada','dano','1d6','fogo',corpo,CENA(1));
 g('Aspecto do Verão','dano','1d6','arma em chamas',null,CENA(1));
 g('Saliva Corrosiva','dano','1d6','',/mordida/i); g('Saliva Corrosiva','dano','1d6','arma coberta de saliva',w=>!/mordida/i.test(w.n));
 g('Cobrir de Pólvora','dano','1d6','alvo coberto de pólvora (fogo)');
 g('Criar Oportunidade','dano','1d10','alvo sob Xadrez de Batalha',null,PM(1));
 g('Sequência Dilaceradora','dano','2d8','2º ataque, se ambos acertaram',null,PM(1));
 g('Identificar Presas','dano',0,'informações obtidas da espécie',null,AC(1,()=>99));
 g('Barragem de Golpes','dano',0,'acertos de aliados no alvo',null,AC(1,(f,D)=>D.nivel));
 g('Invocar os Ancestrais','dano',0,'ancestrais adjacentes',null,AC(2,()=>99));

 /* perícias e resistências que valem sempre */
 g('Sentidos Élficos','mist perc',2); g('Atlético','atle',2); g('Vitalidade|Rato das Ruas','fort',2);
 g('Vontade de Ferro','vont',2); g('Saque Rápido|Pescador','inic',2); g('Familiar Gato','furt',2);
 g('Vanguardista','ofic',2,'no Ofício escolhido'); g('Pose Assustadora|Terror Profundo','inti',2);
 g('Olhos Vermelhos','inti',torm); g('Mãos Membranosas','atle fort',torm); g('Mãos Membranosas','luta',torm,'para agarrar');
 g('Legião Aberrante',res,torm,'contra manobra ou efeito que mira só você');
 g('Mente Aberrante',res,torm,'contra efeito mental');
 g('Investigador','inve',2); g('Investigador','intu',soma('int'));
 g('Mente Criminosa','ladi furt',soma('int')); g('Dom da Furtividade','furt',soma('sab'));
 g('Presença Paralisante|Líder Enérgico','inic',soma('car')); g('Vitalidade das Fadas','fort',soma('car'));
 g('Compreender os Ermos','sobr',2); g('Presente: Língua da Natureza','ades sobr',2);
 g('Carcereiro','enga furt inti',2); g('Carcereiro',res,2,'contra efeito mental');
 g('Pedinte','enga furt',2); g('Estirpe Arcana','mist',2); g('Chassi Gracioso','dipl',2); g('Dupla Prontidão','perc',2);
 g('Pequeno e Rechonchudo','enga',2); g('Pajem','dipl',2); g('Acólito Escudeiro','reli',2); g('Valentia Nata','inic',5);
 g('Perceber Farsas','intu',5); g('Senhor do Submundo|Velho de Guerra','inti',5); g('Grão-Mestre','dipl nobr',5);
 g('Necrologia','cura fort',esc4('Necromante',2,5,3));
 g('Discrição Divina','furt '+res,esc4('Usurpador',1,6,3));
 g('Herói dos Sete Instrumentos',todas+' luta pont',(w,D,f,q)=>((f.per||{})[q.sk||(w&&w.sk)]||{}).tr?0:D.nivel>=15?3:D.nivel>=7?2:1,'');

 /* distinções: bônus condicionais (os permanentes estão em distincoes-auto.js) */
 g('Cabeça nas Nuvens',todas+' dano',1,'pilotando uma aeronave');
 g('Lar Infernal',todas,5,'em área de Tormenta');
 g('Predadora',todas+' dano',1,'contra o alvo marcado');
 g('Flecha Fantasma','atq',5,'com a flecha fantasma');
 g('Destemor Inflamado',todas+' dano',2,'após um efeito de medo');
 g('Golpe Concentrado','dano','1d8','ataque desarmado',corpo);
 g('Montaria Feérica','cava',5,'para correr ou saltar');
 g('Coração Duro','dano',2,'com armas');
 g('Armadilheiro Experiente',todas,2,'testes ligados a armadilhas');
 g('Honra do Pistoleiro','dano',2,'arma de fogo leve ou de uma mão',fogo);
 g('Domínio da Pólvora',todas,2,'ligado a armas de fogo ou munições');
 g('Ferreiro Sagrado','dano',2,'arma que você fabricou');
 g('Palma Mística','atq',2,'ataque de magia, com mão livre');
 g('Invocação Corrompida','perc',5,'com o amigo presente');
 g('Quem Ri Por Último…',todas,1,'último na iniciativa, contra quem já agiu');
 g('Rápido no Gatilho','inic',(w,D,f)=>2*(f.pod||[]).filter(p=>p.t=='distincao'&&p.dst=='pistoleiro-de-smokestone'&&!p.mk).length,'');

 /* perícias e resistências de situação */
 g('Esquiva Sagaz','refl',esc4('Bucaneiro',1,4,3),'sem armadura pesada nem imóvel');
 g('Reptiliano','furt',5,'sem armadura ou roupa pesada');
 g('Andarilho Urbano','enga inve',2,'na cidade');
 g('Terreno Associado','furt perc mist reli sobr',attr('sab',1),'no terreno do sítio sagrado');
 g('Caminho do Cavaleiro: Montaria','ades cava',5,'com a sua montaria');
 g('Ginete de Javali','ades cava',2,'com o javali');
 g('Caminhar pelas Paredes','atle',10,'para saltar');
 g('Desejo de Liberdade','luta '+res,5,'contra agarrar ou efeito de movimento');
 g('Autoridade Eclesiástica','dipl inti',5,'com devotos do seu deus');
 g('Suserano','dipl inti',5,'com vassalos de nível menor');
 g('Envolto em Mistério','enga inti',5,'contra ignorantes ou supersticiosos');
 g('Conversão de Fé','reli',5,'com devotos do seu deus'); g('Conversão de Fé','reli',-5,'com devotos de outro deus');
 g('Finta Acrobática','enga',soma('des'),'para fintar');
 g('Gavinhas','luta',2,'para desarmar ou derrubar');
 g('Vendedor de Carcaças','sobr',5,'para extrair recursos');
 g('Banquete selvagem','inti',5,'após devorar, em forma selvagem');
 g('Introdução Calorosa',car,2,'apresentou o próprio nome');
 g('Nome na Arena',car,(w,D,f)=>LUT.cena(f,'lutArena')??2,'após passar no teste de Luta');
 g('Senescal',todas,(w,D)=>D.nivel>=17?4:D.nivel>=11?3:D.nivel>=5?2:1,'ação de base, domínio ou negócio');
 g('Convicção Ambiciosa',todas,2,'lutando em desvantagem');
 g('Cancioneiro da Esperança',todas,2,'durante a canção');
 g('Missa: Superar as Limitações',todas+' luta pont','1d6','um único teste');
 g('Esforçado',todas,2,'teste estendido');
 g('Amo',todas,-2,'amo presente em perigo ou sob condição');
 g('Determinação Inabalável',res,2,'com metade dos PV ou menos');
 g('Paixão: Hospitalidade',res,duelo,'dentro da aura',null,{so:f=>!!(f.cavAt||{}).Hospitalidade,auto:true});
 g('Lâminas Guardiãs',res,2,'duas armas, inimigo no alcance');
 g('Agrilhoar os Caídos',res,0,'espíritos acumulados',null,AC(2,(f,D)=>Math.max(2,2*Math.max(D.atr.int,D.atr.car))));
 g('Cortejo de Espadas','refl',2,'contra o inimigo que você passou');
 g('Gingado Elusivo','refl',5,'sob Dança Marcial',null,PM(2));
 g('Xadrez de Batalha','refl',2,'contra o oponente analisado',null,CENA(1));
 g('Fuga Formidável','acro atle',5,'fugindo',null,CENA(1));
 g('Contatos no Submundo','inve',5,'para interrogar na comunidade',null,CENA(2));
 g('Vestido Para a Ocasião','enga',5,'para disfarce',null,CENA(1));
 g('Manipulação Esquelética','furt',5,'como pilha de ossos',null,CENA(1));
 g('Forma de Macaco','furt',5,'como macaco',null,CENA(2));
 g('Presente: Mais Lá do que Aqui','furt',5,'corpo sumido',null,CENA(2));
 g('Armadura de Ossos','inti',2,'',null,CENA(2));
 g('Exaltar Honra','dipl nobr',5,'devotos de Lin-Wu ou com código',null,CENA(2)); g('Exaltar Honra','enga furt ladi',-5,'dentro da aura');
 g('Celebridade Artoniana',todas,5,'contra o fã',null,CENA(3));
 g('A Pessoa Certa para o Trabalho',ladino+' luta pont',10,'perícia de ladino ou Ataque Furtivo',null,PM(5));
 g('Dom da Profecia',todas+' luta pont',2,'',null,PM(2));
 g('Firula Inspiradora',todas,0,'após passar em Atuação',null,OP(()=>seq(4,k=>({pm:1,v:k,rot:'+'+k}))));
 g('Espreitar',todas,0,'contra a criatura marcada',null,OP(()=>seq(6,k=>({pm:0,v:k,rot:'+'+k}))));
 g('Postura de Combate: Muralha Intransponível','refl',0,'com escudo',null,OP((f)=>seq(4,(k,i)=>({pm:2+2*i-((f.pod||[]).some(p=>p.n=='Mestre das Posturas'&&p.on!==false)?1:0),v:1+i,rot:'+'+(1+i)})),{cena:true}));

 /* ---- 3ª leva: Mitos, distinções e outros pacotes ---- */
 const pat=D=>D.nivel>=17?3:D.nivel>=11?2:D.nivel>=5?1:0;                     /* patamar acima de iniciante */
 /* magias na ficha e poderes novos */
 g('Escola de Duelo','dano',2,'Escola Clássica: outra mão vazia',corpo,{so:f=>BUC.escola(f,'Clássica')}); g('Escola de Duelo','refl',2,'Escola Ambidestra: duas armas',null,{so:f=>BUC.escola(f,'Ambidestra')});
 g('Meditação Autoafirmativa','atq',1,'“Eu sei lutar.”'); g('Piqueiro','dano',w=>{const m=String(w.dano||'').match(/d(\d+)/);return m?'2d'+m[1]:''},'alvo fez investida',corpo);
 g('Magia Ofídica','dano','1d8','investida montada'); g('Empunhadura Poderosa','atq',-2,'arma de tamanho maior');
 g('Língua de Prata','ades atua dipl enga inti joga',(w,D,f)=>Math.floor(NOB.nv(f)/2),'',null,PM(2));
 g('Aura Sagrada','fort refl vont',attr('car',1),'aura ativa',null,{auto:f=>PAL.aura(f)}); g('Marquês','fort refl vont',attr('car'),'',null,{so:f=>(f.pod||[]).some(p=>p.n=='Caminho do Governante')});
 g('Exaltação do Rejeitado','fort refl vont',0,'após magia divina',null,OP(()=>seq(5,k=>({pm:0,v:k,rot:'+'+k}))));
 g('Ataque Furtivo','ame',1,'com Diagrama anatômico');
 const dePoder=(f,s,fora)=>(f.pod||[]).filter(p=>p.s==s&&!/^Distinção/.test(p.n)&&p.n!=fora).length;
 const meus=(s,base,fora)=>(w,D,f)=>base+Math.floor(dePoder(f,s,fora)/2);
 /* poderes que pedem perícia: a escolha é feita na própria tabela e fica salva em f.tabesc[nome] */
 const ESC=(n,opts,x)=>({esc:{n,opts},...x});
 const qualquer=(todas+' luta pont').split(' '), deIntCar='conh guer inve joga mist nobr ades atua dipl enga inti'.split(' '), deInt='conh guer inve joga mist nobr'.split(' ');
 const gEsc=(nome,n,opts,v,cond,x)=>g(nome,'?',v,cond,null,ESC(n,opts,x));
 gEsc('Deformidade',2,qualquer,2,'');
 gEsc('Herança de Deathok',2,qualquer,2,'');
 gEsc('Esperteza Vulpina',2,deIntCar,2,'');
 gEsc('Herança Erudita',1,deInt,soma('car'),'');
 gEsc('Caminho da Perfeição (Mashin)',1,qualquer,2,'');
 gEsc('Escolhido de Aharadak',1,qualquer,2,'');
 gEsc('Só os Loucos Sabem',2,qualquer,3,'se já era treinado nela');
 gEsc('Pacto Hábil',1,qualquer,(w,D)=>2+pat(D),'teste do guia elemental');
 gEsc('Perícia Mística',1,qualquer,(w,D)=>2+pat(D),'');

 /* perícias que valem sempre */
 g('Arborícola|Táticas de Guerrilha|Predador Aquático','furt',2); g('Adestrar Montaria','ades',2);
 g('Natureza Predadora','enga furt',2); g('Praga Monstruosa|Sentidos Selvagens (Velocis)|Sentidos Selvagens (Voracis)','sobr',2);
 g('Cria de Masmorra','inti sobr',2); g('Criatura da Noite|Sentidos Felinos','furt perc',2);
 g('Sentidos da Realeza','inti perc',2); g('Sentidos Glaciais|Sentidos Rapinantes','perc sobr',2);
 g('Espírito Corvino','perc',2); g('Linhagem Kipane: Ar','perc',2); g('Linhagem Kipane: Água|Passo Instantâneo','acro',2);
 g('Linhagem Kipane: Fogo|Instintos Traiçoeiros','dipl',2); g('Linhagem Kipane: Terra|Rainha da Selva','atle',2);
 g('Linhagem Kipane: Terra','luta',2,'em manobra');
 g('Mente Aberta','dipl inve',2); g('Bori Enredado|Herança de Nivenciuén','mist',2); g('Herança de Odisseia','inic perc',2);
 g('Herança de Venomia','enga',2); g('Herança de Venomia',res+' luta',2,'contra manobra ou efeito de movimento');
 g('As Muitas Vidas de um Gato','acro',soma('car'));
 g('Distinção: Retalhador Panzajiri','furt',meus('Retalhador Panzajiri',2));
 g('Distinção: Retalhador Panzajiri','dano',meus('Retalhador Panzajiri',2),'arma de corte',corpo);

 /* perícias e resistências de situação */
 g('Herança de Kundali','luta',2,'em manobra');
 g('Chassi de Palha','furt',2,'em florestas'); g('Cria das Águas','furt sobr',2,'dentro d’água');
 g('Corpulento|Ginete Natural',todas+' luta pont',-2,'carregando um cavaleiro');
 g('Celebrante da Vida','dipl',5,'mudar atitude de ubaneris, com traje da corte');
 g('Herança de Serena',res,2,'contra quem você não feriu nesta cena');
 g('Escolhido de Arsenal/Keen','dipl',-2);
 g('Escolhido de Hyninn','furt',2,'com o familiar');
 g('Escolhido de Lin-Wu','vont',2,'dentro da aura'); g('Escolhido de Lin-Wu','enga furt',-5,'dentro da aura');
 g('Escolhido de Tanna-Toh','conh guer mist nobr reli','1d6','após passar numa dessas, 1/cena');
 g('Escolhido de Tenebra','furt',5,'aura de sombras',null,CENA(2));
 g('Escolhido de Thwor',todas,2,'1ª vez que usa a perícia na cena, 1/cena');
 g('Escolhido de Allihanna','ades',2,'se já falava com animais');
 g('Ego',todas+' luta pont',5,'',null,PM(1));
 g('Inspiração Concedida',todas,0,'+1 por teste na cena, sem repetir perícia',null,AC(1,()=>99,{pm:2}));
 g('Poder da Amizade',todas,1,'melhor amigo à vista');
 g('Igual ao Lar',todas,1,'no lar provisório');
 g('Sono Reparador',todas+' luta pont','1d6','sonho inspirador, um teste');
 g('Chamado das Trevas',todas,0,'sem repousar na terra: −1 por bênção',null,OP(()=>seq(6,k=>({pm:0,v:-k,rot:'−'+k}))));
 g('Dieta de Sangue','ades atua dipl enga joga',-2,'após sangue de monstro');
 g('Língua Primordial',car,5,'com espíritos da sua afinidade');
 g('Licantropia: habilidades do personagem licantropo','ades',5,'com animais da sua fera');
 g('Licantropo Verdadeiro','atq perc sobr',meus('Andarilho do Ocaso',1,'Licantropo Verdadeiro'),'forma híbrida ou de fera');
 g('Fraqueza Glacial',res,-5,'contra frio'); g('Fraquezas Ofídicas',res,-5,'contra Músicas de bardo');
 g('Pernas Aprimoradas (Mashin)','atle',5,'',null,CENA(2));
 g('Natureza Gloriosa','atle fort',2,'se escolheu este benefício',null,CENA(3));
 g('Natureza Gloriosa','passo',1,'arma natural escolhida',natural);
 g('Sacrário da Resiliência',res,0,'dentro do sacrário',null,OP(()=>seq(4,(k,i)=>({pm:2*i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 'Aquático|Ártico|Colina|Deserto|Floresta|Montanha|Pântano|Planície|Subterrâneo'.split('|').forEach(t=>g('Terreno associado: '+t,'furt perc mist reli sobr',attr('sab',1),'no terreno '+t));

 /* ---- Bucaneiro e Duelista ---- */
 const N=(pm,nota,x)=>({pm,nota,...x});
 g('Panache','dano',0,'este golpe foi crítico ou derrubou o alvo',null,N(0,'recupera 1 PM',{faz:f=>BUC.panache(f)}));
 g('Passo das Ondas','atq',0,'ao acertar, 1/rodada',null,N(2,'mova metade do deslocamento, sem reações'));
 g('Estocada no Flanco','atq',0,'venceu o teste para passar pelo inimigo, 1/rodada',corpo,N(2,'corte ou perfuração deixa sangrando'));
 g('Onda de Sangue','dano',0,'o alvo ficou sangrando',null,N(0,'sangramento um passo maior; falha no próximo teste para estancar'));
 g('Estampido Ensurdecedor','atq',0,'adjacentes abalados e surdos',fogo,N(1,'Fort CD Car reduz a 1 rodada'));
 g('Bloqueio Desconcertante','atq',0,'após o inimigo errar ou ser aparado',null,N(1,'alvo desprevenido contra este ataque'));
 g('Remise','atq',0,'em En Garde, ação agredir, 1/rodada',corpo,N(2,'ataque adicional'));
 g('Esgrima Sambur','atq',0,'duas armas leves ou ágeis, ação agredir',leve,N(1,'um ataque com cada arma'));
 g('Golpe Humilhante','atq',0,'acertos no alvo humilhado (−1 Defesa cada)',null,AC(1,(f,D)=>D.atr.car,{pm:2}));
 g('Ardil Afiado','luta pont',attr('car'),'manobra (Audácia)',null,PM(2));
 g('Ardil Afiado','luta pont',(w,D)=>2*D.atr.car,'manobra contra desprevenido (no lugar da anterior)',null,PM(2));
 g('Lobo do Mar',todas+' luta pont',attr('car'),'Audácia em lugar nunca visitado',null,PM(1));

 /* ---- Caçador e Seteiro ---- */
 const P=(pm,nota)=>({pm,nota}), lancas=/lança(?! montada| de justa)/i;
 /* Inimigo: repete os dados da Marca (a opção do nível já marcado vem primeiro) */
 g('Inimigo de (Criatura)','dano',0,'presa do tipo ou raça escolhida (dobra os dados)',null,OP(f=>{const a=CAC.marca(f),L=CAC.DADOS.slice(0,CAC.maxM(f)).map(d=>({pm:0,v:d,rot:'+'+d}));return a>0&&L[a]?[L[a],...L.filter((x,i)=>i!=a)]:L}));
 g('Ponto Fraco','ame',2,'dobro: a presa é o seu Inimigo');
 g('Golpe do Predador','dano',0,'causou dano na presa marcada',null,P(0,'fica sangrando (ou o sangramento sobe um passo)'));
 g('Tiro de Supressão','dano',0,'dano na presa marcada com arco ou besta',disparo,P(0,'presa: −1 cumulativo no dano dela (limite PM da Marca)'));
 g('Sequência do Predador','dano',0,'Ambidestria, tipos diferentes, ambos acertaram',null,P(1,'manobra: desarmar, derrubar ou quebrar'));
 g('Disparo Constritor','atq',0,'após mirar',disparo,P(2,'manobra de desarmar, empurrar ou quebrar'));
 g('Rajada de Flechas','dano',0,'acertos na área (+2 cada)',disparo,AC(2,()=>99,{pm:2}));
 g('Mestre do Disparo','atq',0,'contra a presa, 1/rodada',disparo,P(0,'ataque adicional em Ações extras'));
 g('Chuva de Lâminas','atq',0,'ao usar Ambidestria, 1/rodada',corpo,P(2,'ataque adicional com a arma primária'));
 g('Tempestade de Lâminas','atq',0,'junto da Chuva de Lâminas',corpo,P(0,'ataque adicional com a arma secundária'));
 g('Bote','atq',0,'investida com duas armas',corpo,P(1,'ataque adicional com a arma secundária'));
 g('Tiro Trespassante','atq',0,'reduziu o alvo a 0 PV',disparo,P(1,'ataque adicional em outro alvo na linha'));
 g('Lanceiro','passo',1,'com as duas mãos',lancas);
 g('Empatia Selvagem (Caçador)','ades',0,'com animais',null,{nota:'vale para mudar atitude e persuasão'});
 const troca2=de=>(w,D,f,q)=>q.sk&&D.sk[de]&&D.sk[q.sk]?Math.max(0,D.sk[de].tot-D.sk[q.sk].tot):0;
 g('Batedor Marcial','guer',troca2('sobr'),'Sobrevivência no lugar de Guerra');
 g('Flecheiro','ofic',troca2('sobr'),'Sobrevivência no lugar de Ofício: munições');

 /* ---- Frade: ofícios ---- */
 [['Cozinheiro da Abadia','combine dois pratos num teste (paga os dois)'],['Ofício do Mosteiro','vestuário com uma melhoria (artesão)'],['Copista','pergaminhos como Escrever Pergaminho'],
  ['Psicografia','pergaminho de qualquer magia divina: CD +5'],['Zelador dos Vinhedos','poções em forma de bebida (cozinheiro)']].forEach(([n,nota])=>g(n,'ofic',0,'ao fabricar',null,{nota}));

 /* dados que multiplicam no crítico: mx = nome da linha cujos dados passam a multiplicar */
 g('Tiro de Abate','dano',0,'após mirar',dist,{mx:'Marca da Presa'});
 g('Flagelo Elemental','dano',0,'',corpo,{mx:'Combate Elemental'});
 g('Flagelo Elemental','mult',1,'lançou magia de 4º/5º círculo do seu elemento neste turno',corpo);
 g('Exterminar Presa','dano',0,'',null,{mx:'Marca da Presa'});
 g('Lança da Princesa','atq dano',2,'pairando ou voando',/lança/i);
 g('Lança da Princesa','dano','1d8','dano de luz · dura a cena',/lança/i,CENA(2));
 /* sub: os dados desta linha substituem os da outra */
 g('Lança da Justiça','dano','2d12','troca o +1d8 da Lança da Princesa · dura a cena',/lança/i,{pm:5,cena:true,sub:'Lança da Princesa'});
 g('Lança da Justiça','dano',0,'alvo morto-vivo',/lança/i,{mx:'Lança da Justiça'});
 /* passos de dano */
 g('Abençoar Arma','passo',1,'arma da divindade',null,CENA(3));
 g('Abusar dos Fracos','passo',1,'alvo sob efeito de medo');
 g('Arma Improvisada','passo',1,'arma improvisada',desarm);
 g('Armamento Aberrante','passo',(w,D,f)=>torm(w,D,f)-1,'arma orgânica',corpo,CENA(1));
 g('Arremessador','passo',1,'funda ou arma de arremesso',/funda|azagaia|adaga|machadinha|arpão|shuriken|rede|boleadeira|dardo/i);
 g('Chave','passo',1,'manobra contra quem você agarra',desarm);
 g('Corpo Aberrante','passo',(w,D,f)=>1+Math.floor(Math.max(0,(f.pod||[]).filter(p=>p.s=='Tormenta').length-1)/4),'',desarm);
 g('Ferreiro','passo',1,'arma feita por você',corpo);
 g('Espada Justiceira','passo',1,'arma de corte',corpo,CENA(1));
 g('Marrada Poderosa','passo',1,'investida com os chifres',natural);
 g('Mestre em Arma','passo',1,'com a arma escolhida');
 g('Presas Primordiais','passo',2,'se já tinha mordida',/mordida/i);
 g('Forma de Lobo','passo',1,'em forma de lobo, se já tinha mordida',/mordida/i);
 g('Truque da mão lesta','passo',2,'após trocar a arma de mão',corpo);
 g('Técnica Avançada','passo',1,'Escola de Tiro',fogo,{so:f=>BUC.escola(f,'de Tiro')}); g('Técnica Avançada','dano',3,'Escola Clássica (total +5)',corpo,{so:f=>BUC.escola(f,'Clássica')});

 /* ataque e dano */
 g('Desprezar Cura','atq dano',(w,D)=>2+pat(D),'');
 g('Escolhido de Arsenal/Keen','atq ame',1); g('Escolhido de Arsenal/Keen','atq ame',1,'menos da metade dos PV (dobra)');
 g('Esgrima do Povo Ancestral','atq dano',1,'se tiver Acuidade com Arma',/espada curta|espada longa|florete/i);
 g('Arte da Guerra','dano',2,'arma marcial, se já era proficiente');
 g('Revoada de Texugos','dano',2,'',corpo,CENA(3));
 g('Roedor|Forma híbrida: Rato','mult',1,'crítico em alvo sem armadura',/mordida/i);
 g('Alma da Fornalha','dano','1d6','com Calor Natural (total 2d6)',null,CENA(2));
 g('Alma em Erupção','dano','1d6','fogo: gaste 2 PV na ficha',null,OP(()=>[{pm:0,v:'1d6',rot:'+1d6, perde 2 PV'}]));
 g('Arma de Morte','dano',2,'arma imbuída (trevas)');
 g('Arma de Morte','dano',0,'quedas com a arma',null,AC(1,(f,D)=>D.atr.for));
 g('Canhão Energético (Mashin)','dano',dado,'arma energizada',fogo,PM(1));
 g('Chassi Dourado','dano','1d6','contra a criatura culpada (luz)',null,CENA(1));
 g('Salto Anurídeo','atq',2,'após o salto (investida)'); g('Salto Anurídeo','dano',dado,'após o salto',null,PM(2));
 g('Dança da Areia','dano',0,'alvo em alcance curto',null,OP((f)=>seq(1+mais(nv(f,'Miragem'),4),(k,i)=>{const d=['1d4','1d6','1d8','1d10','1d12','3d6'][Math.min(i,5)];return {pm:1+i,v:d,rot:'+'+d}}),{cena:true}));
 g('Presas de Sombras','dano',(w,D,f)=>['1d6','1d8','1d10','1d12','3d6','4d6'][Math.min(5,Math.floor(dePoder(f,'Andarilho do Ocaso','Presas de Sombras')/2))],'arma natural (trevas)',natural,CENA(1));
 g('Dínamo Vivo','dano',0,'cargas elétricas',null,AC(1,(f,D)=>dePoder(f,'Gêmeo do Trovão')+D.atr.con));

 /* ---- 4ª leva ---- */
 g('Crítico Brutal','mult',1,'corpo a corpo ou arremesso',w=>corpo(w)||arrPont(w));
 g('Presas Afiadas','ame',2,'arma natural',natural);
 g('Investida Convicta','atq dano',attr('car'),'em investida',null,PM(1));
 g('Mago Vermelho','atq dano',(w,D,f)=>{const n=nv(f,'Bardo');return 1+(n>=6)+(n>=10)+(n>=14)},'arma leve ou ágil',leve);
 g('Bravata Imprudente','atq ame',2,'após vencer com a restrição');
 g('Suporte de Tropas','atq',2,'flanqueando (soma aos +2 do flanqueio)',corpo);
 g('Música: Marcha Vitoriosa','dano',0,'+1 a cada 10 em Atuação',null,AC(1,()=>10));
 g('Exército de Um Grupo Só','atq',0,'aliados no bando',null,AC(2,()=>99));

 /* ---- 5ª leva: poderes e distinções que faltavam ---- */
 /* nº de poderes da mesma distinção que `nome` (sem contar a marca) */
 const nDist=(f,nome)=>{const me=(f.pod||[]).find(p=>p.n==nome);return me&&me.dst?(f.pod||[]).filter(p=>p.t=='distincao'&&p.dst==me.dst&&!p.mk).length:1};
 const metadeOutros=nome=>(w,D,f)=>1+Math.floor(Math.max(0,nDist(f,nome)-1)/2);
 const arremesso=/azagaia|adaga|machadinha|arpão|shuriken|rede|boleadeira|dardo|lança(?! montada| de justa)|tridente|funda|chakram/i;
 g('Arremesso Violento','passo',1,'em fúria, com arma de arremesso',arremesso);
 g('Força dos Titãs','dano',0,'ataque corpo a corpo ou de arremesso',null,{pm:1,nota:'no resultado máximo de um dado da arma, role um dado extra (até Força dados)'});
 g('Conhecimento Anatômico','dano',(w,D,f)=>Math.ceil(nv(f,'Ladino')/2)+(((f.inv||[]).find(i=>i.id==w.id)||{}).enc||[]).reduce((d,n)=>/^Assassina/.test(n)?'d10':d,'d8')+letal(f),'contra humanoides (troca o Ataque Furtivo)',null,{sub:'Ataque Furtivo'});
 g('Cavaleiro das Paixões','atr',5,'teste para usar uma Paixão');
 /* escolhe o bônus do atributo no ataque e +1d8 no dano, por 2 PM */
 const golpeAtr=k=>(f,D,q)=>{const v=D.atr[k];return q.tipo=='atq'?[{pm:2,v,dano:'+1d8',rot:`${v>=0?'+':''}${v} no ataque e +1d8 no dano`},{pm:2,v:2,dano:'+1d8',rot:'+2 no ataque (já soma o atributo) e +1d8 no dano'}]:[{pm:2,v:'1d8',rot:'+1d8 no dano'}]};
 g('Ataque Subjugante','atq dano',0,'',corpo,OP(golpeAtr('car')));
 g('Vitória da Ordem','atq dano',0,'',corpo,OP(golpeAtr('sab')));
 g('Destruir Anticriação','atq dano',0,'com Golpe Divino, são 2 dados extras no lugar',corpo,OP(golpeAtr('car')));
 g('Prata da Casa','atq dano',metadeOutros('Prata da Casa'),'arma de fogo que você fabricou',fogo);
 g('Armas da Paz','atq dano',1,'causando dano não letal');
 g('Ira Dracônica','atq dano',2,'',null,CENA(3));
 g('Predação Monstruosa','atq dano',0,'após devorar um monstro',natural,AC(1,(f)=>1+Math.floor(Math.max(0,nDist(f,'Predação Monstruosa')-1)/2)));
 g('Mestre Esgrimista','mult',1,'',/florete|rapieira/i);
 g('Sentença de Bolso','ame',2,'',fogo); g('Sentença de Bolso','dano','2d6','alvo desprevenido',fogo); g('Sentença de Bolso','inti',2);
 g('Bala nas Costas','ame',10,'1º ataque contra o oponente na cena',null,PM(1));
 g('Terror de Lamnor','ame',2,'alvo desprevenido');
 g('Através da Selvageria','mult',1,'em forma selvagem',natural);
 g('Foco Marcial','dano','1d8','após a ação de movimento',desarm);
 g('Escama da Honra','dano','1d6','com o amuleto, 1/rodada',corpo);
 g('Tiro à Traição','passo',1,'alvo desprevenido ou sob medo');
 g('Seguir a Norma','fort vont',2);
 g('Traçar Perfil',todas+' luta pont',(w,D,f)=>nDist(f,'Traçar Perfil'),'contra a criatura com perfil traçado',null,CENA(2));
 g('Sequência Dedutiva','conh guer inve mist nobr cura intu perc reli sobr vont ades atua dipl enga inti joga',0,'testes ligados à aventura (Int, Sab ou Car)',null,AC(1,f=>nDist(f,'Sequência Dedutiva')));

 /* ---- Mitos de Arton: poderes que mudam uma rolagem (os de área ou com dano próprio ficam de fora) ---- */
 const daClasse=(f,c)=>(f.classes||[]).some(x=>String(x.n).startsWith(c));          /* nomes repetidos em outras classes */
 const faces=w=>(String(w.dano||'').match(/d(\d+)/)||[])[1], doisDados=w=>faces(w)?'2d'+faces(w):'';
 const ate=(n,fn)=>OP((f,D,q)=>seq(n,k=>fn(k,f,D,q)));                               /* o jogador escolhe quantos (categorias, criaturas…) */
 const passoD=(base,n)=>['1d4','1d6','1d8','1d10','1d12'][Math.min(4,base+n)];
 g('Caçador de Kaijus','dano',0,'criatura maior (não humanoide): escolha quantas categorias acima',null,ate(4,k=>({pm:1,v:k+'d6',rot:'+'+k+'d6 ('+k+' categoria'+(k>1?'s':'')+')'})));
 g('Bênção: Guerreiro da Honra','atq dano',(w,D)=>Math.max(2,1+pat(D)),'contra criatura desonesta');
 g('Espada do Herói','dano','1d8','luz',w=>/espada/i.test(w.n),CENA(2));
 g('Enxerto: Tenacidade Elevada','atle',2); g('Enxerto: Tenacidade Elevada',res,2,'contra efeitos de movimento'); g('Enxerto: Tenacidade Elevada','dano',dado,'em investida');
 g('Dom do Fim: Misoteísta','dano','1d6','psíquico, contra devotos e criaturas divinas'); g('Dom do Fim: Misoteísta',res,2,'contra efeitos divinos');
 g('Presente: Apóstata','inti',5,'',null,CENA(3)); g('Presente: Apóstata',todas,1,'contra devotos e criaturas divinas',null,CENA(3)); g('Presente: Apóstata','dano',2,'contra devotos e criaturas divinas',null,CENA(3));
 g('Presente: Ceifar Escamas','dano',(w,D,f)=>passoD(2,D.nivel>=14?2:D.nivel>=7?1:0),'contra dragões, raças dracônicas e devotos');
 g('Presente: Proteção Sagrada',res,2,'contra efeitos divinos'); g('Presente: Proteção Sagrada',res,(w,D)=>Math.max(2,1+pat(D)),'contra dragões e raças dracônicas');
 g('Armas do Rei','dano','1d8','essência',w=>corpo(w)&&!/espada|lança|martelo/i.test(w.n),CENA(2));
 g('Aversão a Desonra','dano','1d6','eletricidade: alvo desonesto ou de energia negativa',null,CENA(1));
 g('Espinhos da Rosa','dano',0,'armas empunhadas',null,OP((f,D)=>seq(1+mais(D.nivel,4),k=>({pm:1+k,v:1+k,rot:'+'+(1+k)})),{cena:true}));
 const oni=/clava|maça|tacape|tetsubo/i;
 g('Valentão do Leste','atq dano',2,'',w=>oni.test(w.n)); g('Valentão do Leste','inti',2,'empunhando clava, maça, tacape ou tetsubo');
 g('Valentão do Leste','passo',(w,D)=>D.nivel>=7?1:0,'',w=>oni.test(w.n));
 g('Kar En Tuk','dano',dado,'contra inimigo sangrando',corpo);
 g('Marca da Morte','mult',1,'contra a presa marcada, se for inimigo');
 g('Golpe de Honra','dano',doisDados,'contra criatura desonrada',null,PM(2));
 g('Investida Imparável','dano',0,'investida montada: escolha quantas criaturas acertou',null,ate(8,k=>({pm:3,v:2*k,rot:'+'+2*k+' ('+k+' acertada'+(k>1?'s':'')+')'})));
 g('Asas da Justiça','atq dano',(w,D,f)=>maxCirc(f,D)+(f.pod||[]).filter(p=>p.t=='concedido').length,'contra dragão');
 g('Ataque Calculado','atq',attr('int'),'arma leve ou ágil, com Ataque Especial, 1/rodada',corpo,PM(2));
 g('Especialista em Vanguarda','atq',attr('sab'),'com Ataque Especial, 1/rodada',fogo,PM(2)); g('Especialista em Vanguarda','dano',5,'na Coronhada, se já a tinha');
 g('Investida Atlética','atq',0,'em investida: +1 a cada 10 no teste de Atletismo',null,ate(6,(k,f,D,q)=>({pm:2,v:k,rot:'+'+k+' no ataque'})));
 g('Investida Atlética','dano',w=>doisDados(w),'em investida, se acertar',null,PM(2));
 g('Sacrifício Bélico','atq dano',5,'a arma é destruída, 1/cena',corpo,{pm:6,nota:'ameaça +1 por melhoria e mult. +1 por encanto'});
 g('Truque Desonesto: Ataque nas Juntas','dano',0,'se acertar: +1 a cada 5 acima da Defesa',null,ate(8,k=>({pm:2,v:k,rot:'+'+k})));
 g('Xeque-Mate','atq',2,'contra o alvo do Xadrez da Batalha'); g('Xeque-Mate','dano',5,'contra o alvo do Xadrez da Batalha');
 g('Arte Marcial: Boxe Externo','atq',2,'assumindo a arte marcial',corpo); g('Arte Marcial: Boxe Externo','enga',(w,D,f)=>(f.pod||[]).some(p=>p.n=='Finta Aprimorada')?5:2,'para fintar');
 g('Arte Marcial: Luta Livre','ame',1,'assumindo a arte marcial',desarm);
 g('Coxas Grossas','dipl',2,'criatura atraída por coxas (critério do mestre)'); g('Coxas Grossas','dano',dado,'ataque com as pernas',desarm);
 g('Jiu-Jitsu Ubaneri','passo',1,'alvo desprevenido, com Boxe Externo e Luta Livre',desarm);
 g('Golpe Punitivo','dano',5,'com Golpe Divino: atordoa 1 rodada (Fort CD Car)',corpo,PM(3));
 g('Disparos Múltiplos','atq',0,'flechas adicionais',w=>arco.test(w.n),ate(3,k=>({pm:0,v:-2*k,rot:'−'+2*k+' ('+k+' flecha'+(k>1?'s':'')+' a mais)'})));
 g('Disparos Múltiplos','dano',5,'flechas a mais no mesmo alvo, em vez de alvos extras',w=>arco.test(w.n));
 g('Firula Matadora','dano',1,'com Firula Inspiradora (dobra no crítico)',null,PM(2));
 g('Um Tiro, uma Baixa','dano',3,'acerto crítico, 1/rodada (também multiplica)',fogo,PM(4));
 g('Arma Letal','dano',0,'arma de bruxeiro',null,OP((f)=>seq(1+mais(nv(f,'Bruxeiro'),4),k=>({pm:k,v:k+'d4',rot:'+'+k+'d4'})),{cena:true}));
 g('Vínculo do Caçador','dano','2d8','arma de bruxeiro: abissais, lefeu e mortos-vivos');
 g('Escola do Lobo','ame',1,'arma de bruxeiro'); g('Escola do Lobo','passo',1,'arma de bruxeiro, com Arma Letal',null,PM(3));
 g('Onimusha','atq dano',(w,D,f)=>maxCirc(f,D),'contra criaturas da Tormenta, abissais e cultistas');
 g('Adrenalina',todas,(w,D,f)=>nv(f,'Hemófago')>=14?2:1,'',null,CENA(3));
 g('Aurora da Dor','dano',0,'+1 a cada 20 de dano sofrido',null,AC(1,(f,D)=>D.nivel));
 g('Inquisição','atq dano',0,'armas de fogo, contra o marcado',fogo,OP((f)=>{if(!daClasse(f,'Inquisidor'))return[];const n=nv(f,'Inquisidor');return seq(1+Math.floor(n/5),(k,i)=>[{pm:2+i,v:2+i,rot:'+'+(2+i)},...(n>=11?[{pm:3+i,v:2*(2+i),rot:'+'+2*(2+i)+' (dobrado)'}]:[])]).flat()},{cena:true}));
 g('Seringa Monstruosa','atq dano',2,'sob o efeito da seringa',corpo);
 g('Sem Misericórdia','dano',(w,D,f)=>nv(f,'Inquisidor')>=15?'3d6':'2d6','alvo que falhou contra a Intenção Justiceira',fogo);
 g('Tiro de Execução','mult',1,'acerto crítico em alvo marcado',null,PM(2));
 g('Jackpot','dano',0,'dispara todas as balas, 1/rodada',fogo,ate(6,k=>({pm:3,v:10*k,rot:'+'+10*k+' ('+k+' bala'+(k>1?'s':'')+')'})));
 g('Presa de Dragão','dano','2d6','energia escolhida',corpo,CENA(5));
 g('Alma Justiceira','atq ame',1,'contra seres corruptos');
 g('Bala Benta','dano','2d10','luz: abissais e mortos-vivos, com a munição benta',fogo);
 g('Cangaceiro','dano',(w,D)=>D.nivel>=2?Math.floor(D.nivel/2)+'d6':0,'flanqueando, 1/rodada',fogo,PM(3));
 g('Odeio Gente Barulhenta','perc dano',5,'contra quem fez algo chamativo na cena');
 g('Investida Dracônica','dano',0,'em investida: 1d8 a cada 10 no Atletismo',null,ate(6,k=>({pm:2,v:k+'d8',rot:'+'+k+'d8'})));
 g('Sopro','dano',(w,D)=>(2+mais(D.nivel,4,5))+'d8','com Presa Perfurante, energia escolhida',null,PM(2));
 g('Transmitir Verdade','dano',dado,'contra espíritos e mortos-vivos',fogo,PM(1));
 g('Discurso Motivador',todas,0,'discurso feito (aliados)',null,OP((f,D)=>seq(1+mais(D.nivel,6,3),(k,i)=>({pm:3+2*i,v:1+i,rot:'+'+(1+i)})),{cena:true}));
 g('Discurso Motivador','dano',0,'discurso feito (aliados)',null,OP((f,D)=>seq(1+mais(D.nivel,6,3),(k,i)=>({pm:3+2*i,v:2+2*i,rot:'+'+(2+2*i)})),{cena:true}));
 const virt=f=>1+(f.pod||[]).filter(p=>String(p.n).startsWith('Virtude Paladinesca')).length;
 g('Foice da Ceifadora','atq dano',0,'golpe com virtude',corpo,OP((f,D,q)=>{const d=virt(f)+'d8'+(D.atr.sab?(D.atr.sab>0?'+':'')+D.atr.sab:''),c=D.atr.car;
   return [q.tipo=='atq'?{pm:3,v:c,dano:'+'+d,rot:`${c>=0?'+':''}${c} no ataque e +${d} no dano`}:{pm:3,v:d,rot:'+'+d+' no dano'}]}));
 g('Faro Predatório','atq dano',(w,D,f)=>daClasse(f,'Polimorfo')?2:0,'contra a criatura marcada, em forma selvagem',null,CENA(2));
 g('Filho das Trevas','dano',0,'trevas, sustentado',null,OP((f,D)=>seq(1+(D.nivel>=9?mais(D.nivel,4,5):0),(k,i)=>{const d=passoD((f.pod||[]).some(p=>p.n=='Fúria da Tempestade'&&p.on!==false)?2:1,i);return {pm:2+i,v:d,rot:'+'+d}}),{cena:true}));
 g('Golpe Profano','atq dano',0,'',corpo,OP((f,D,q)=>{const c=D.atr.car;return [q.tipo=='atq'?{pm:3,v:c,dano:'+1d8',rot:`${c>=0?'+':''}${c} no ataque e +1d8 de trevas`}:{pm:3,v:'1d8',rot:'+1d8 de trevas'}]}));
 g('Golpe Profano','dano','1d8','com o Golpe Profano: alvo desonesto, corrupto ou vilão',corpo); g('Golpe Profano','dano','1d8','com o Golpe Profano: alvo é lacaio',corpo);
 g('Chama Fria','dano','1d8','frio',null,CENA(3));
 g('Vigor Sobrenatural',res,2,'contra efeitos mundanos');
 g('Visão Acelerada','acro refl',attr('sab'),'1/rodada',null,PM(2)); g('Velocista Alado','refl',2,'voando',null,PM(2)); g('Asas de Ferro','refl',2,'por 1 rodada',null,PM(1));
 g('Decreto: Proteja-Me!',res,2,'sob o decreto'); g('Especialista em Análise',res,2,'contra a espécie identificada');
 g('Terror do Submundo','inti',attr('int'),'',null,PM(1));
 g('Ludibriar','atq',2,'após passar pelo inimigo com Acrobacia'); g('Ludibriar','dano',(w,D,f)=>Math.min(D.atr.car,D.nivel),'após passar pelo inimigo com Acrobacia');
 g('Andar na Prancha','dano',0,'alvo com medo: +2 a cada 5 de diferença',null,ate(6,k=>({pm:1,v:2*k,rot:'+'+2*k})));
 g('Fulmegação','dano',0,'com Golpe Elemental',null,OP(()=>seq(8,k=>({pm:k,v:2*k,rot:'+'+2*k})),{cena:true}));
 g('Marca do Julgamento','dano',0,'corpo a corpo, contra o marcado',corpo,OP((f)=>seq(1+mais(nv(f,'Vigilante'),4),(k,i)=>({pm:2+i,v:k+'d8',rot:'+'+k+'d8'})),{cena:true}));
 g('Marca do Julgamento','atq',0,'contra o alvo marcado',corpo,{vant:1});
 g('Ordem Bélica (Arsenal)','dano','3d6','trevas: arma de duas mãos, 2 cargas de ferro',corpo,PM(5));

 /* ---- encantos e materiais da arma que a ficha não soma sozinha: [alvos, valor, condição, PM] ---- */
 const ARMA={
  'Flamejante':[['dano','1d6','fogo',0,true]],'Congelante':[['dano','1d6','frio',0,true]],'Corrosiva':[['dano','1d6','ácido',0,true]],'Elétrica':[['dano','1d6','eletricidade',0,true]],
  'Tumular':[['dano','1d8','trevas',0,true],['dano','1d8','mais 1d8; você perde 1d8 PV',2]],
  'Piedosa':[['dano','1d8','vira dano não letal',0,true]],
  'Energética':[['atq',4,'']],
  'Anticriatura':[['dano','4d8','contra o tipo da arma, 1/rodada',2]],
  'Sagrada':[['dano','2d8','contra o mal ou devotos de energia negativa']],
  'Profana':[['dano','2d8','contra o bem ou devotos de energia positiva']],
  'Destruidora':[['atq',2,'contra construtos e objetos'],['dano','2d8','contra construtos e objetos']],
  'Dilacerante':[['dano',10,'só em acerto crítico']],
  'Lancinante':[['dano',10,'só em acerto crítico (não soma com Dilacerante)']],
  'Esmagador':[['atq',2,''],['dano',2,''],['passo',1,'']],
  'Matéria vermelha':[['dano','1d6','você perde 1 PV por acerto',0,true]],
  'Prata':[['dano',2,'contra espíritos e mortos-vivos']],
  /* lembretes: [lado, texto, condição, PM] */
  'Drenante':[['ldano','alvo fica fraco e você ganha 2d10 PV temporários','acerto crítico em criatura viva']],
  'Trovejante':[['ldano','alvo atordoado por 1 rodada (Fortitude evita)','acerto crítico, 1/cena']],
  'Excruciante':[['ldano','alvo fica fraco; se já estava, debilitado','ao acertar criatura viva']],
  'Sanguinária':[['ldano','alvo fica sangrando (cumulativo)','ao acertar criatura viva']],
  'Venenosa':[['latq','se acertar, alvo perde 1d12 PV por rodada durante 3 rodadas','1/rodada',2]]};
 /* ---- itens do inventário: [nome, alvos, valor, condição, tipo] · tipo: 'eq' vestido/empunhado (marcado se equipado) ·
    'uso' ferramenta ou consumível (sempre desmarcado) · 'arma' vale só atacando com o próprio item · 'man' manobra com a arma equipada ---- */
 const CAR='ades atua dipl enga inti joga',RES='fort refl vont',SAB='ades cura intu perc reli sobr vont';
 const I=[];
 const it=(tipo,nome,alvos,v,cond,filtro,x)=>I.push({tipo,nome,alvos,v,cond:cond||'',filtro,...x});
 const vest=(...a)=>it('eq',...a),uso=(...a)=>it('uso',...a),arm=(...a)=>it('arma',...a),man=(...a)=>it('man',...a);
 /* acessórios e itens mágicos */
 uso('Lupa','inve',0,'procurando com a lupa',null,{vant:1});
 uso('Pão de Thwor','fort atle luta',0,'Fortitude ou perícia de Força, 1 vez no dia',null,{nota:'pode rolar o teste de novo'});
 uso('Instrução marcial','atq','1d4','gaste 1 dado de auxílio (controle à parte quantos restam)');
 vest('Anel da beleza ilusória','ades atua dipl enga joga',5);
 vest('Botas do andarilho das sombras','furt',5,'ambiente urbano ou escuro');
 vest('Braçadeiras do Arqueiro','dano',2,'',w=>w.sk=='pont');
 vest('Caveira Maldita',RES,2,'na área, se você canaliza negativa');
 vest('Cinto da leveza graciosa','acro',5);
 vest('Cinturão do trobo','atle',5,'para erguer peso');
 vest('Colar da perseverança','vont',5);
 vest('Faixas do Pugilista','atq dano',2,'',w=>w.id=='des'||/desarmado/i.test(w.n));
 vest('Manto da Aranha',RES,5,'contra venenos');
 vest('Manto da Resistência',RES,2);
 vest('Manto do Morcego','furt',5);
 vest('Manto Élfico','furt',5,'com o capuz');
 vest('Monóculo da franqueza','intu',10,'para perceber mentiras');
 vest('Máscara do predador','inve sobr',5,'procurar ou rastrear');
 vest('Ocarina da melodia distante','atua',2);
 vest('Papiro das estrelas','sobr perc',5,'orientar-se, rastrear ou evitar surpresa');
 vest('Robe do Arquimago',RES,4,'arcanista de 9º nível ou mais');
 vest('Sandálias de Valkaria','acro atle',5,'terreno escorregadio ou escalar');
 vest('Escudo da luz estelar','perc',5); vest('Escudo da natureza viva','fort',2);
 vest('Escudo Impérvio',RES,5); vest('Rubis da Virtude',RES,1);
 vest('Monóculo da Verdade','inic intu perc',10);
 vest('Vestido Noturno','enga refl',2); vest('Tapeçaria da Guerra','guer',2);
 vest('Colar de Presas','inti',2); vest('Colar de Presas','dipl',-2);
 vest('Ossos Dracônicos','inti',4); vest('Ossos Dracônicos','dipl',-2);
 vest('Instrumento da Alegria','atua',1); vest('Botas Inquietas','fort',5,'marcha forçada');
 vest('Alabarda da Coragem','inic',5,'devoto de Khalmyr ou Lin-Wu');
 /* armaduras e vestuário */
 vest('Armadura acolchoada','fort',2); vest('Armadura de ossos','inti',1);
 vest('Cota de moedas','dipl',2); vest('Veste de teia de aranha','furt',5);
 vest('Armadura de justa',RES+' cava',5,'para não ser derrubado da montaria');
 vest('Anel eclesiástico','dipl inti',1,'clérigo ou frade');
 vest('Andrajos de aldeão','inve',2,'para interrogar'); vest('Bandana','inti',1); vest('Camisa bufante','atua',1);
 vest('Capa esvoaçante','enga',1); vest('Capa pesada','fort',1); vest('Casaco longo','fort',5,'contra frio');
 vest('Farrapos de ermitão','ades',2); vest('Farrapos de ermitão','dipl',-2);
 vest('Gorro de ervas','vont',1); vest('Hábito monástico','vont',2,'contra efeitos mentais');
 vest('Hábito sacerdotal',CAR,2,'com devotos do seu deus');
 vest('Jaqueta de couro','inve',1,'para interrogar'); vest('Luva de falcoaria','ades',2,'com pássaros');
 vest('Luva de pelica','ladi',1); vest('Manto camuflado','furt',2,'no terreno certo'); vest('Manto eclesiástico','reli',1);
 vest('Robe místico','mist',1); vest('Roupão elegante','dipl',5,'na sua base ou domínio');
 vest('Sapatos de camurça','acro',1); vest('Tabardo','dipl',1); vest('Traje selako','atle',2,'para nadar');
 vest('Veste de seda','refl',1); vest('Óculos de aeronauta','pilo',1);
 vest('Garras do predador primal','dano',1,'em forma selvagem, arma natural');
 vest('Penas do predador primal','atle',2,'em forma selvagem');
 vest('Símbolo sagrado',RES,1,'devoto, usando ou empunhando');
 /* ferramentas e equipamento */
 uso('Apito de caça','ades',1); uso('Baralho marcado','joga',2,'com cartas'); uso('Baralho do Caos','joga',10);
 uso('Coleção de livros','conh guer mist nobr reli',1,'só no assunto da coleção'); uso('Luneta','perc',5,'observar ao longe');
 uso('Barraca','sobr',2,'para acampar'); uso('Corda','atle',5,'subir ou descer'); uso('Mapa','sobr',5,'orientar-se na região');
 uso('Mochila discreta','ladi',5,'para ocultar itens'); uso('Apanhador de sonhos',RES,2,'dormindo');
 /* comida, bebida e preparados */
 uso('Assado de entranhas','dano',1,'se comeu hoje, na cena ativada',w=>w.sk!='pont');
 uso('Omelete monstruosa','dano',2,'se comeu hoje'); uso('Omelete monstruosa',SAB,-2,'se comeu hoje');
 uso('Ouro de dragão','atq',1,'se comeu hoje, na cena ativada'); uso('Sashimi de kraken','dipl',2,'se comeu hoje');
 uso('Cerveja deheoni',RES,1,'se bebeu'); uso('Hidromel uivante','dano',2,'se bebeu',w=>w.sk!='pont');
 uso('Sidra ahleniense',CAR,2,'se bebeu'); uso('Cozido de pimenta','fort',1,'se comeu hoje');
 uso('Cosmético',CAR,2,'se usou nesta cena');
 /* armas: só com o próprio item */
 arm('Espada Baronial','atq dano',1,''); arm('Espada Baronial','atq dano',1,'com código de conduta');
 arm('Vingadora Sagrada','atq dano',5,'se você é paladino');
 arm('Vingança de Khinlanas','atq dano',1,'elfo ou devoto de Glórienn'); arm('Vingança de Khinlanas','atq dano',1,'elfo e devoto (total +2)');
 arm('Espadim','atq dano',1,'se treinado em Nobreza'); arm('Arco montado','dano',2,'montado, sem sofrer a penalidade');
 arm('Katana da Determinação','dano',2,'após derrotar um lefeu');
 arm('Lança da Dominação','atq dano',1,'devoto de Kallyadranoch'); arm('Lança da Dominação','dano','1d10','devoto de Kallyadranoch');
 arm('Espada Sortuda',RES,2,'');
 /* habilidades de ataque dos itens específicos: lembrete com o custo em PM */
 const lem=(n,alvo,nota,cond,pm)=>it('arma',n,alvo,0,cond,null,{nota,pm});
 lem('Arco das sombras','atq','se acertar, alvo cego por 1 rodada (Fort CD Des)','',2);
 lem('Arco do crepúsculo','atq','se acertar, alvo ofuscado por 1d4 rodadas','',1);
 lem('Azagaia fantasma','atq','ignora a RD do alvo','arremessando',1);
 lem('Adaga da bruma','dano','você fica invisível por 1 rodada','se acertar',2);
 lem('Florete Fugaz','atq','crítico no turno dá um ataque adicional','ao agredir',1);
 lem('Espada da tempestade','dano','atordoamento em todos que escolher em alcance curto','acerto crítico',2);
 lem('Martelo do titã','dano','empurra o alvo 6m','acerto crítico',2);
 lem('Machado da natureza','dano','você recupera 1d12+1 PV','acerto crítico');
 lem('Lança da fênix','dano','você recupera 10 PV','ao reduzir um inimigo a 0 PV');
 /* 5ª leva de itens */
 const corte=w=>w.sk!='pont'&&/espada|sabre|montante|cimitarra|katana|machad|foice|alfange|gládio|cutelo|faca/i.test(w.n);
 const todoTeste='atr acro ades atle atua cava conh cura dipl enga fort furt guer inic inti intu inve joga ladi mist nobr perc pilo refl reli sobr vont luta pont atq';
 const semDado=x=>!(x.enc||[]).some(n=>/^Flamejante/.test(n));
 arm('Lança montada','dano','2d8','investida montada');
 uso('Estribos','dano','1d8','investida montada, vestido pela montaria',w=>w.sk!='pont');
 arm('Clava de lava','dano','1d6','fogo (Flamejante)',semDado); it('arma','Clava de lava','dano','2d6','sobe o fogo para 3d6',null,{pm:1});
 it('arma','Punhal das profundezas','dano','3d6','ácido',null,{pm:1});
 uso('Joia do deserto','dano','1d6','arma em chamas (fogo)',corte); uso('Joia do deserto','dano','1d6','+1d6 contra mortos-vivos',corte);
 uso('Éter elemental','dano','1d4','arma coberta com o éter');
 arm('Martelo de Doherimm','dano','1d8','se você é anão'); arm('Martelo de Doherimm','dano','1d8','anão, contra criatura Grande ou maior');
 arm('Machado Silvestre','dano','1d8','ambiente ermo ao ar livre');
 it('arma','Língua do Deserto','passo',1,'lâmina em chamas até o fim da cena (fogo)',null,{pm:1,cena:true});
 arm('Machado Lamnoriano','passo',1,'devoto de Thwor, em fúria'); arm('Machado Lamnoriano','passo',1,'patamar campeão ou superior');
 arm('Maça Monstruosa','passo',2,'devoto de Megalokk'); arm('Maça Monstruosa','passo',2,'patamar campeão ou superior');
 vest('Couro de Monstro','dano','2d6','com Ataque Poderoso ou em investida');
 vest('Loriga do Centurião','dano','2d6','liderando aliados (fogo)',w=>w.sk!='pont');
 vest('Carapaça Demoníaca','dano','1d8','devoto de energia negativa (trevas)',w=>w.sk!='pont');
 vest('Escudo do Eclipse','dano','1d8','dano de trevas');
 uso('Pé de cabra','atrfor',5,'abrir porta, janela ou baú');
 uso('Aparelho de chá','dipl enga','1d4','com quem toma chá com você, 1/cena');
 vest('Máscara completa',CAR,1,'só na perícia da máscara'); vest('Rufo','dipl',1,'usando com traje da corte');
 uso('Caparazão','dipl inti',1,'montaria vestindo o caparazão');
 uso('Baba de troll',todoTeste,'1d4','um teste até o fim do dia'); uso('Batata valkariana',todoTeste,'1d6','um teste até o fim do dia');
 uso('Banho quente',RES,'1d6','próxima resistência');

 /* armas com bônus em manobra */
 man('Chicote','luta',2,'derrubar ou desarmar'); man('Corrente de espinhos','luta',2,'derrubar ou desarmar');
 man('Khopesh','luta',2,'derrubar'); man('Mordida do diabo','luta',2,'agarrar ou desarmar'); man('Bico de corvo','luta',2,'derrubar ou quebrar');
 man('Desmontador','luta',2,'agarrar, derrubar ou empurrar'); man('Malho','luta',2,'derrubar ou empurrar'); man('Mangual','luta',2,'desarmar');
 man('Tan-korak','luta',2,'derrubar ou desarmar'); man('Tetsubo','luta',2,'derrubar ou empurrar'); man('Tridente','luta',2,'derrubar');
 man('Neko-te','atle',2,'escalar'); man('Adaga','ladi',5,'para ocultar a adaga');

 uso('Flechas pesadas (20)','atq',-2,'usando estas flechas'); uso('Virotes pesados (20)','atq',-2,'usando estes virotes');
 vest('Rondel','atq',-2); vest('Elmo leve','inic perc',-2); vest('Elmo pesado','inic perc',-5,'sem proficiência em armadura pesada'); vest('Elmo pesado','inic perc',-2,'com proficiência em armadura pesada');
 uso('Algravia',CAR,1,'por dose'); uso('Arpéu','atle',5,'subir muro com corda'); uso('Cerimônia religiosa','reli vont',1,'assistiu à cerimônia'); uso('Caldeirão da Vida',RES,2,'se comeu hoje');
 arm('Espada de execução','atq',-5,'sem preparar'); arm('Clava-grão','dano',2,'já aplica Sabedoria no dano'); arm('Alfange Dourado','atq',-2,'sem sacrifício');
 const nz=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function daItem(f,q){
  const out=[],marc=f.tabp||{};
  I.forEach((r,i)=>{
   const k=nz(r.nome),ach=(f.inv||[]).filter(x=>{const n=nz(x.n);return n==k||n.startsWith(k+' ')});
   const o=ach.find(x=>x.eq)||ach[0];
   /* efeitos vindos só de melhorias/encantos/perfil do item não substituem a linha por nome */
   if(!o||(o.au||[]).some(e=>e.alvo!=AU_MX&&!e.enc&&!e.mel&&!e.mag))return;
   if((r.tipo=='arma'||r.tipo=='man')&&!ach.some(x=>x.eq))return;
   const a=r.alvos.split(' ');let alvo;
   if(q.tipo=='teste'){if(!a.includes(q.sk)&&!ehAtr(a,q))return;alvo=q.sk}
   else{alvo=q.tipo=='atq'?'atq':a.includes('passo')?'passo':'dano';if(!a.includes(alvo))return;
    if(r.tipo=='arma'&&!ach.some(x=>x.id==q.w.id))return;
    if(r.filtro&&!r.filtro(r.filtro==semDado?o:q.w))return}
   const cond=r.cond||(r.tipo=='eq'&&!o.eq?'se estiver usando':r.tipo=='uso'?'com o item':'');
   const id=r.cena?'cena|'+r.nome:q.chave+'|i|'+r.nome+'|'+i,m=marc[id],passo=alvo=='passo'?r.v:0;
   out.push({n:o.n,vant:r.vant,nota:r.nota,ame:0,mult:0,passo,bonus:passo?0:typeof r.v=='string'?'+'+r.v:r.v,pm:r.cena&&m?0:r.pm||0,cena:r.cena,cond,fonte:'Item',id,
    on:r.cena?!!m:r.pm?false:m!==undefined?m:!cond})});
  return out;
 }
 /* teste de atributo puro (sem perícia): alvo 'atr' (qualquer) ou 'atrfor', 'atrdes'… */
 const ATRT={for:'Força',des:'Destreza',con:'Constituição',int:'Inteligência',sab:'Sabedoria',car:'Carisma'};
 const ehAtr=(a,q)=>!q.sk&&q.tipo=='teste'&&a.some(y=>y=='atr'&&/^Teste de/.test(q.nome||'')||y.startsWith('atr')&&y.length>3&&q.nome=='Teste de '+ATRT[y.slice(3)]);
 const itemDe=(f,w)=>(f.inv||[]).find(i=>i.id==w.id);
 /* nomes dos encantos e materiais do item, na forma base (“Flamejante”, “Prata”…) */
 const extrasDe=it=>[...(it.enc||[]).map(n=>[String(n).replace(/\s*\(.*?\)\s*$/,''),'Encanto']),
  ...(it.mel||[]).flatMap(m=>(Array.isArray(m.mats)?m.mats:m.mat?[m.mat]:[]).map(x=>[String(x).split(' — ')[0],'Material']))];
 function daArma(f,q){
  const out=[],marc=f.tabp||{};
  const poe=(n,alvo,v,cond,pm,fonte,i,fixo)=>{
   const id=q.chave+'|w|'+n+'|'+i,m=marc[id],rq=window.REQ&&fonte=='Situação'?REQ(cond,f,q):null,
    l={n,ame:0,mult:0,passo:0,bonus:0,pm:pm||0,cond,fonte,id,on:pm?false:m!==undefined?m:!cond||!!fixo||rq===true};
   if(rq===false)return;
   if(alvo=='lembrete')l.nota=v;else if(alvo=='passo')l.passo=v;else l.bonus=typeof v=='string'?'+'+v:v;
   out.push(l)};
  const sit=(n,v,cond,i)=>poe(n,'atq',v,cond,0,'Situação',i);
  if(q.tipo=='atq'||q.tipo=='dano'){
   const it=itemDe(f,q.w);
   if(it)for(const [n,fonte] of extrasDe(it))(ARMA[n]||[]).forEach(([alvo,v,cond,pm,fixo],i)=>{
    const noAtq=alvo=='atq'||alvo=='latq';if((q.tipo=='atq')!=noAtq)return;
    poe(n,alvo[0]=='l'?'lembrete':alvo,v,cond,pm,fonte,i,fixo)});
   const tem=m=>it&&(it.mel||[]).some(x=>x.n==m);
   if(q.tipo=='dano'){
    if(tem('Espinhoso'))poe('Espinhoso','passo',1,'ataque com o escudo',0,'Melhoria',0,true);
    if(tem('Injeção Alquímica'))[['ácido','2d4'],['fogo alquímico','1d6'],['água benta, só contra mortos-vivos e abissais','2d10']].forEach(([nm,dd],i)=>
     poe('Injeção Alquímica: '+nm.split(',')[0],'dano',dd,'gasta 1 dose carregada ('+nm+')',0,'Melhoria',i));
    if(/presa de serpente/i.test(q.w.n))poe('Presa de Serpente','lembrete','no crítico, o dado aumenta 1 passo antes de multiplicar','acerto crítico',0,'Item',0)}
  }
  if(q.tipo=='atq'){
   const tem=n=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
   if(corpo(q.w)){
    const fm=!!(q.vtt&&window.REQ&&REQ.flanco(f,q));
    if((!q.vtt||fm)&&!(tem('Código de Honra')&&!tem('Cavaleiro Bandido')))poe('Flanqueando','atq',2,'aliado do lado oposto',0,'Situação',0,fm);
    sit('Investida',2,'em investida',1);
    sit('Atacando caído',-5,'você está caído',2)}
   else if(!tem('Disparo Preciso'))sit('Alvo em corpo a corpo',-5,'atirando em quem está engajado',3);
   sit('Posição elevada',2,'você está acima do alvo',4);
   sit('Alvo sob cobertura leve',-5,'equivale a +5 na Defesa dele',5);
   const semDes=!/desarmado/i.test(q.w.n);
   if(semDes&&!(corpo(q.w)&&tem('Ataque Piedoso')))sit('Dano não letal',-5,'usando arma letal para não matar',6);
   if(semDes&&corpo(q.w)){sit('Arremessar sem alcance',-5,'arma sem alcance arremessada',7);
    if(tem('Arremesso Violento'))sit('Arremessar sem alcance, em fúria',-2,'no lugar do −5',9)}
   if(/azagaia|arpão/i.test(q.w.n))sit('Arma de arremesso no corpo a corpo',-5,'golpeando em vez de arremessar',8);
  }
  if(q.tipo=='dano'&&q.w&&corpo(q.w))poe('Investida insuflada','dano','2d8','um nobre usou Insuflar Investida em você',0,'Situação',0);
  /* falta a ferramenta: -5 quando o item não está no inventário */
  if(q.tipo=='teste')[['Gazua','ladi','abrir fechadura'],['Estojo de disfarces','enga','disfarce'],['Sela','cava','cavalgar montaria sem sela'],['Equipamento de viagem','sobr','fazer acampamento']].forEach(([n,sk,c])=>{
   if(q.sk==sk&&!(f.inv||[]).some(x=>nz(x.n).startsWith(nz(n))))poe('Sem '+n.toLowerCase(),'atq',-5,c,0,'Falta item',0)});
  /* manobra (teste de Luta) com arma Equilibrada */
  if(q.tipo=='teste'&&q.sk=='luta'&&(f.inv||[]).some(i=>i.eq&&(i.mel||[]).some(m=>m.n=='Equilibrada')))
   poe('Equilibrada','atq',2,'em manobra com a arma equilibrada',0,'Melhoria',0);
  return [...out,...daItem(f,q)];
 }

 /* habilidades do Mitos Antigo sem “(Antigo)” no nome que usam as linhas daqui */
 const ANT_TAB=new Set(['Maculelê','Cordão de Ouro','Chute Relâmpago','Lembrete Mortal']);
 /* ---- Bardo e variantes ---- */
 const tp=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
 const pelaArte=sk=>(w,D,f,q)=>D.sk.atua&&D.sk[sk]?Math.max(0,D.sk.atua.tot-D.sk[sk].tot):0;
 const umaMao=w=>w.sk!='pont'&&!/montante|alabarda|lança montada|machado de guerra|tacape|bordão|marreta|gadanho/i.test(w.n);
 g('Esgrima Mágica','luta',pelaArte('luta'),'Atuação no lugar de Luta (inspirado)',umaMao);
 g('Balada do Atirador','pont',pelaArte('pont'),'Atuação no lugar de Pontaria (inspirado)',w=>w.sk=='pont'&&!/arco longo|besta pesada|mosquete|canh/i.test(w.n));
 g('Harpista Élfico','pont',pelaArte('pont'),'Atuação com arco (inspirado)',/arco/i);
 g('Dança Acrobática','acro',pelaArte('acro'),'Atuação no lugar de Acrobacia');
 g('Bailarino','atle',pelaArte('atle'),'Atuação no lugar de Atletismo');
 const treinar=(w,D,f,q)=>D.sk[q.sk]&&!D.sk[q.sk].tr?D.treino:0;
 const naoLuta=Object.keys({acro:1,ades:1,atle:1,atua:1,cava:1,conh:1,cura:1,dipl:1,enga:1,furt:1,guer:1,inic:1,inti:1,intu:1,inve:1,joga:1,ladi:1,mist:1,nobr:1,ofic:1,perc:1,reli:1,sobr:1}).join(' ');
 g('Eclético',naoLuta,(w,D,f,q)=>tp(f,'Focar na Carreira')||tp(f,'Foco na Carreira (Antigo)')?0:treinar(w,D,f,q),'como se fosse treinado',null,PM(1));
 g('Versatilidade',naoLuta,treinar,'como se fosse treinado',null,PM(1));
 g('Lendas e Histórias','conh mist nobr reli',0,'rolar de novo (informação ou identificar)',null,{pm:1,nota:'pode rolar este teste de novo'});
 g('Mestre dos Sussurros','inve enga',0,'interrogar ou intriga: role 2d20, use o melhor',null,{vant:true});
 g('Estrelato','dipl enga inti',3,'após impressionar plateia (+5 em vez de +2)');
 g('Maldita Bebida','fort',5,'contra bebida alcoólica');
 g('Inspiração Maior',todas+' luta pont',0,'dado de auxílio',null,OP((f)=>seq(1+mais(nv(f,'Bardo'),4),(k,i)=>({pm:2+i,v:k+'d6',rot:'+'+k+'d6'})),{cena:true}));
 g('Música: Cantiga Animada (Antigo)',todas+' luta pont',0,'dado de auxílio, próximo teste',null,OP(()=>seq(5,(k,i)=>({pm:0,v:'1d'+(4+2*i),rot:'+1d'+(4+2*i)}))));
 g('Moshpit','dano',(w,D,f)=>BRD.inspJ(f)===null?0:(1+BRD.inspJ(f))+'d6','enquanto a Inspiração durar');
 g('Moshpit (Antigo)','dano',0,'Bater Cabeça',null,OP(()=>[{pm:0,v:'2d6',rot:'+2d6 (movimento)'},{pm:0,v:'2d8',rot:'+2d8 (padrão)'}]));
 g('Cantiga Inspiradora (Antigo)','dano','1d6','Cantiga Animada (psíquico)');
 g('Música: Ciranda dos Pés (Antigo)','dano',0,'quadrados movidos até o inimigo',null,OP(()=>seq(12,k=>({pm:0,v:k,rot:'+'+k}))));
 g('Ciranda de Rebolo (Antigo)','atq',0,'quadrados da Ciranda no ataque',null,OP(()=>seq(12,k=>({pm:1,v:k,rot:'+'+k}))));
 g('Espada Encantada','dano',0,'junto com o Golpe Elemental',corpo,OP(()=>BRD.ELEM.map(([el,rot])=>({pm:0,v:0,el,rot})),{faz:(f,l)=>BRD.encantada(f,l.ops[l.sel].el)}));
 g('Ginga','atq dano',(w,D,f)=>1+mais(nv(f,'Capoeirista'),5),'após mover 6 m');
 g('Maculelê','dano',(w,D,f)=>{const d=String(w.dano||'').match(/d(\d+)/);return d&&BRD.ginga(f)&&nv(f,'Capoeirista')>=3?(1+mais(nv(f,'Capoeirista'),6,3))+'d'+d[1]:0},'sob Ginga (impacto)',w=>BRD.leve({...w,id:w.des?'des':w.id}));
 g('Cordão de Ouro','dano',attr('car'),'desarmado ou arma leve',w=>BRD.leve({...w,id:w.des?'des':w.id}));
 /* gatilhos: marcar a linha executa o efeito quando a rolagem sai */
 g('Golpe Mágico','dano',0,'acertei um ataque corpo a corpo (inspirado)',corpo,{so:f=>BRD.inspirado(f),nota:'+2 PM temporários',faz:f=>BRD.golpe(f)});
 g('Lembrete Mortal','dano',0,'derrubou um inimigo (não lacaio)',null,{nota:'recupera PM (círculo máximo)',faz:f=>BRD.lembrete(f)});
 g('Chute Relâmpago','atq',0,'ataque corpo a corpo, 1/rodada',corpo,{pm:1,nota:'+1 ataque desarmado (ação livre)'});
 g('Música: Jogo da Morte (Antigo)','dano',0,'acertei (acumula)',corpo,{so:f=>f.brdMorte>0,nota:'+1 acúmulo',faz:f=>BRD.morte(f,'hit')});
 const cargaX=(k,v,rot)=>OP(f=>[1,2].filter(q=>(q<2||(f.pod||[]).some(p=>p.n=='Arte Sublime'&&p.on!==false))&&BRD.cargas(f,k)>=q).map(q=>({pm:0,q,v:v(q),rot:rot(q)})),{faz:(f,l)=>BRD.gasta(f,k,l.ops[l.sel].q)});
 g('Bravado Magimarcial','dano',0,'gastando carga arcana',null,cargaX('a',q=>q+'d6',q=>`+${q}d6, gasta ${q} carga(s) arcana(s)`));
 g('Dança Defensiva',res,0,'gastando carga marcial',null,cargaX('m',q=>5*q,q=>`+${5*q}, gasta ${q} carga(s) marcial(is)`));
 g('Estrela Talentosa',todas+' luta pont',(w,D,f,q)=>{const s=D.sk[q.sk||(w&&w.sk)];return s&&s.at&&D.atr[s.at]!==undefined?Math.max(0,D.atr.car-D.atr[s.at]):0},'Carisma no lugar do atributo (teste de estímulo)');
 /* Poder situacional: só entra na tabela com o efeito ✨ aplicado no token (arrastado ou clicado).
    Ficam de fora (aparecem sempre) as linhas com custo e as condições que são escolha fixa ou tipo de arma. */
 const SIT_FIXO=/^(arma (em que|de |alongada|natural|improvisada|marcial|leve|que você|feita|corpo)|com a arma|com arma|corpo a corpo ou|na arma natural|funda ou|ataque desarmado$|com espada|com as duas|com duas armas|com armadura|sem armadura|uma mão livre|Escola|se já|se tiver)|no lugar d/i;
 const ehSit=(cond,x)=>!!cond&&!(x&&(x.pm||x.op||x.acum||x.cena))&&!SIT_FIXO.test(cond);
 const SIT=Object.keys(T).filter(n=>T[n].some(r=>ehSit(r[2],r[4])));
 if(window.EMG)SIT.forEach(n=>{if(!EMG.E[n])EMG.E[n]={sit:1}});

 /* valor de um contador (acumula) */
 function conta(l,n){l.n2=Math.max(0,Math.floor(+n||0));const v=Math.max(0,Math.min(l.n2*l.por,l.lim));l.bonus=v?(l.dado?'+'+v+l.dado:v):0}
 /* linhas que valem para esta rolagem */
 function linhas(f,q){
  const out=[],visto=new Set();
  if(!f||!q)return out;
  const lista=typeof fontes=='function'?fontes(f).map(x=>x.o):(f.pod||[]);
  const vivos=window.EMG?EMG.ativos(f):[];if(window.EMG)out.push(...EMG.linhas(f,q));
  const noMapa=!!window.EMG&&EMG.temToken(f);
  /* efeito situacional recebido de outro personagem também vira linha, mesmo sem o poder na ficha */
  const extras=vivos.filter(n=>(EMG.E[n]||{}).sit&&!lista.some(o=>o&&o.n==n)).map(n=>({n,s:'Efeito ativo'}));
  for(const o of [...lista,...extras]){
   const n=o&&o.n;
   const ef=window.EMG&&EMG.E[n];
   /* Mitos Antigo: as linhas vêm do próprio poder (p.tab), nunca da tabela por nome, e sempre desmarcadas */
   const ant=!!o&&String(o.f||'').startsWith('Mitos de Arton (Antigo)');
    /* efeito só lido do texto (gen:2) nunca ligado: não conta como “já calculado” */
    const lido=!!(o.au&&o.au.length&&o.au.every(e=>e.gen===2))&&o.on===false;
    let R=ant?(o.tab?o.tab.map(([a,v,cond,pm])=>[a,v,cond,null,pm?PM(pm):undefined]):/\(Antigo\)$/.test(n)||ANT_TAB.has(n)?T[n]:undefined):T[n];
   if(n=='Ginga')R=T[n];   /* escala com o nível: substitui a linha fixa dos dados */
    /* sem linha própria: o bônus lido do texto vira linha desmarcada */
    if(!R&&lido)R=o.au.filter(e=>e.alvo=='atk'||e.alvo=='dano').map(e=>[e.alvo=='atk'?'atq':'dano',e.v,'confira a condição na descrição']);
   if(!R||!R.length||(ef&&!ef.sit)||vivos.some(v=>!(EMG.E[v]||{}).sit&&(v==n||(EMG.E[v]||{}).de==n))||visto.has(n)||(!lido&&(o.on===false||auCalcula(o))))continue;   /* já calculado pela automação da ficha */
   visto.add(n);
   let D=null,k=0;
   const ativo=vivos.includes(n),umaSo=new Set(R.filter(r=>ehSit(r[2],r[4])).map(r=>r[2])).size==1;
   for(const [alvos,v,cond,arma,x] of R){
    const i=k++,a=alvos.split(' ');
    if(arma&&q.w&&!(arma===desarm&&q.w.arrDes&&o.s=='Lutador')&&!(arma instanceof RegExp?arma.test(q.w.n):arma(q.w)))continue;
    if(x&&x.so&&!x.so(f,q))continue;   /* linha que só existe num estado da ficha (em fúria, com cargas…) */
    const sit=ehSit(cond,x),rq=window.REQ&&!ant?REQ(cond,f,q):null;
    if((rq===false&&!ativo)||(sit&&noMapa&&!ativo&&rq!==true))continue;
    const marcado=!cond||rq===true||!!(x&&x.auto&&(typeof x.auto!='function'||x.auto(f)))||(sit&&ativo&&umaSo);   /* acabou de aplicar: já vem marcado */
    if(x&&x.esc){
     if(q.tipo!='atq'&&q.tipo!='teste')continue;
     const sk=q.tipo=='atq'?q.w.sk:q.sk,p=(f.tabesc||{})[n]||[],falta=p.filter(y=>y).length<x.esc.n;
     if(falta){if(q.tipo=='teste')out.push({n,ame:0,mult:0,passo:0,bonus:0,pm:0,on:false,cond:'',fonte:o.s||o.origem||'Ficha',id:'esc|'+n,escolher:x.esc,picks:p});continue}
     if(!p.includes(sk))continue;
     const val=typeof v=='function'?v(q.w,D||(D=derive(f)),f,q):v;if(!val)continue;
     const id=q.chave+'|'+n+'|'+i,m=(f.tabp||{})[id];
     out.push({n,ame:0,mult:0,passo:0,bonus:val,pm:0,on:m!==undefined?m:marcado,cond,fonte:o.s||o.origem||'Ficha',id,troca:true});continue}
    const alvo=q.tipo=='atq'?a.filter(y=>y=='atq'||y=='ame'||y==q.w.sk):q.tipo=='dano'?a.filter(y=>y=='dano'||y=='mult'||y=='passo'):a.filter(y=>y==q.sk||(y=='ofic'&&/of[ií]cio/i.test(q.nome||''))||ehAtr([y],q));
    if(!alvo.length)continue;
    const base={n,ame:0,mult:0,passo:0,fonte:o.s||o.origem||'Ficha'},marc=f.tabp||{};
    if(x&&x.acum){
     D=D||derive(f);const g0=(f.tabn||{})[n]||{},id=q.chave+'|c|'+n;
     const l={...base,id,por:x.acum.por,lim:x.acum.lim(f,D),dado:x.dado,custo:x.pm||0,uso:x.uso,cont:true};
     conta(l,g0.n);l.pm=l.custo&&!g0.pago?l.custo:0;l.on=l.n2>0&&marc[id]!==false&&!l.uso;l.cond=cond;out.push(l);continue}
    if(x&&x.op){
     const cena=!!x.cena,id=cena?'cena|'+n:q.chave+'|'+n,sel=cena?marc[id]:undefined,pend=q.tipo=='dano'&&q.w&&((f.tabpend||{})[q.w.id]||{})[n];
     if(pend){out.push({...base,id,bonus:pend,pm:0,on:true,cond:'pago no ataque'});continue}
     const ops=x.op(f,D||(D=derive(f)),q);if(!ops.length)continue;
     if(typeof sel=='number'){const j=Math.min(sel,ops.length-1);   /* já ativo: manter sai de graça; escolher outra (ou a mesma de novo) paga o custo dela */
      const L=[{...ops[j],pm:0,k:j,rot:'manter '+ops[j].rot},
       ...(x.outro?[{pm:0,k:j,v:q.tipo=='atq'?x.outro:0,dano:'',rot:'outro alvo: '+(q.tipo=='atq'?'−'+-x.outro+' no ataque':'sem o dano extra')+' (mantém o julgamento)'}]:[]),
       ...ops.map((o,k)=>({...o,k}))];
      out.push({...base,id,cena,ops:L,sel:0,bonus:L[0].v,leva:L[0].dano,levaTipo:ops.some(p=>p.dano),pm:0,on:true,cond:'ativo'})}
     else out.push({...base,id,cena,faz:x.faz,ops,sel:0,bonus:ops[0].v,pm:ops[0].pm,levaTipo:ops.some(p=>p.dano),on:false,cond:[cond,cena?'dura a cena':''].filter(Boolean).join(' · ')});
     continue}
    const val=typeof v=='function'?v(q.w,D||(D=derive(f)),f,q):v;
    const soma=alvo.some(y=>y!='ame'&&y!='mult'&&y!='passo'),bonus=soma?(typeof val=='string'&&val?'+'+val:val):0;
    const ame=alvo.includes('ame')?val:0,mult=alvo.includes('mult')?val:0,passo=alvo.includes('passo')?val:0;
    const mx=alvo.includes('dano')&&x&&x.mx||'';
    const nota=x&&(typeof x.nota=='function'?x.nota(f,q):x.nota)||'',vant=x&&x.vant,rr=x&&x.rr,ig=x&&x.ig;
    if(!bonus&&!ame&&!mult&&!passo&&!mx&&!nota&&!vant&&!rr&&!ig)continue;
    const cena=!!(x&&x.cena),pm=x?x.pm:0;
    const id=cena?'cena|'+n:q.chave+'|'+n+'|'+i,m=marc[id];
    out.push({...base,id,mx,vant,rr,ig,faz:x&&x.faz,sub:x&&x.sub,nota,bonus,ame,mult,passo,cena,pm:cena&&m?0:pm||0,cond:[cond,cena?(m?'ativo':'dura a cena'):''].filter(Boolean).join(' · '),
     on:cena?!!m:pm?false:x&&x.auto&&(typeof x.auto!='function'||x.auto(f))?true:m!==undefined?m:marcado});
   }
  }
  return out;
 }
 /* efeitos “Dados multiplicam no crítico” da aba Automação: viram linhas na janela de dano */
 function daAuto(f,q,ja){
  const out=[],temDados=n=>[...(ja||[]),...out].some(l=>norm(l.n)==norm(n)&&[l.bonus,...(l.ops||[]).map(o=>o.v)].some(v=>/\d*d\d+/.test(String(v||''))));if(!f||!q||q.tipo!='dano'||!q.w||typeof fontes!='function')return out;
  for(const {t,o} of fontes(f))(o.au||[]).forEach((e,i)=>{
   const mx=String(e.gn||'').trim();if(e.alvo!=AU_MX||!mx||o.on===false||!autAtivoEf(t,o,e))return;
   const escopo=e.esc=='self'?(t=='inv'?'i:'+o.id:'all'):e.esc||'all';if(!efEscCasa(escopo,q.w,q.w.sk))return;
   const id=q.chave+'|x|'+o.id+'|'+i,m=(f.tabp||{})[id],cond=e.cnd||'';
   out.push({n:fNome(o),mx,ame:0,mult:0,passo:0,bonus:0,pm:0,cond,fonte:'Automação',id,on:m!==undefined?m:!cond});
   /* o poder escolhido ainda não tem linha com dados: cria uma sozinha */
   if(temDados(mx))return;
   const alvo=auMxAlvo(f,mx),dd=e.dd?(e.dd[0]=='+'?e.dd:'+'+e.dd):alvo&&alvo.dados;if(!dd)return;
   const pm=num(alvo&&alvo.o.c),idL=q.chave+'|xl|'+norm(mx),mL=(f.tabp||{})[idL],cL=e.dd?cond:'confira os dados lidos da descrição';
   out.push({n:alvo?fNome(alvo.o):mx,ame:0,mult:0,passo:0,bonus:dd,pm,cond:cL,fonte:'Automação',id:idL,on:pm?false:mL!==undefined?mL:!cL})});
  return out;
 }
 /* VTT: ataque e dano saem na mesma janela. Junta as duas listas (o mesmo poder vira uma linha só, com o PM cobrado uma vez) */
 function juntas(f,q){
  const par={de:q.de,alvo:q.alvo,vtt:q.vtt};
  const A=[...linhas(f,{tipo:'atq',w:q.w,chave:q.chave,...par}),...daArma(f,{tipo:'atq',w:q.w,chave:q.chave,vtt:true,...par})],Dn=[...linhas({...f,tabpend:{}},{tipo:'dano',w:q.w,chave:q.chaveD,...par}),...daArma(f,{tipo:'dano',w:q.w,chave:q.chaveD,...par})];
  Dn.push(...daAuto(f,{tipo:'dano',w:q.w,chave:q.chaveD,...par},[...Dn,...manuais(f,{tipo:'dano',chave:q.chaveD})]));
  const out=A.map(l=>({...l,atq:true,ids:[l.id]})),livre=out.slice();
  for(const d of Dn){
   const j=livre.findIndex(l=>l.n==d.n&&!!l.pm==!!d.pm&&(d.fonte!='Item'||l.cond==d.cond));
   if(j<0){out.push({...d,soDano:true,ids:[d.id]});continue}
   const l=livre.splice(j,1)[0];l.ids.push(d.id);if(d.mx)l.mx=d.mx;if(d.sub)l.sub=d.sub;if(d.rr)l.rr=d.rr;if(d.ig)l.ig=d.ig;if(d.vant)l.vant=d.vant;l.mult+=d.mult;l.passo+=d.passo;l.ame=Math.max(l.ame,d.ame);
   l.cond=[...new Set([l.cond,d.cond].filter(Boolean))].join(' · ');
   if(!l.levaTipo){if(d.ops){l.opsD=d.ops}else l.dbonus=d.bonus}
   l.pm=Math.max(l.pm,d.pm);l.on=l.on&&d.on;
  }
  return out;
 }
 /* linhas criadas à mão (f.tabm): valem para uma rolagem específica (chave) ou para todo ataque / dano / teste */
 function manuais(f,q){
  return ((f&&q&&f.tabm)||[]).filter(x=>x.esc==q.chave||x.esc==q.tipo).map(x=>{const id=q.chave+'|m|'+x.id,m=(f.tabp||{})[id];
   return {id,mid:x.id,n:x.n,bonus:rmNorm(x.b).v||'',ame:0,mult:0,passo:x.p||0,pm:x.pm,cond:'',on:x.pm?false:m!==undefined?m:true,fonte:'Manual'}})}   /* com custo em PM nunca vem marcada */
 function comAuto(f,q){const L=[...linhas(f,q),...(f&&q?daArma(f,q):[])],M=manuais(f,q);return [...L,...daAuto(f,q,[...L,...M]),...M]}
 const sinal=x=>typeof x=='string'?x.replace(/-/g,'−'):x?(x>0?'+':'−')+Math.abs(x):'';
 const efeito=l=>{if(l.escolher)return '';
  if(l.ops)return l.ops[l.sel].rot+(l.ops[l.sel].pm?', '+l.ops[l.sel].pm+' PM':'');
  let b=sinal(l.bonus);
  if(l.atq){const d=l.levaTipo?l.leva:l.dbonus;b=[b&&b+' no ataque',d?sinal(d)+' no dano':''].filter(Boolean).join(', ')}
  else if(l.soDano&&b)b+=' no dano';
  return [b,l.mx?l.mx+' multiplica no crítico':'',l.ame?'ameaça +'+l.ame:'',l.mult?'mult. +'+l.mult:'',l.passo?'dano '+sinal(l.passo)+(Math.abs(l.passo)>1?' passos':' passo'):'',l.nota||'',l.vant?'vantagem':'',l.rr?'rerrola 1 e 2 nos dados da arma':'',l.ig=='toda'?'ignora toda a RD':l.ig?'ignora '+l.ig+' de RD':'',l.pm?l.pm+' PM':''].filter(Boolean).join(', ')};
 const nomeSk=k=>(typeof PER!='undefined'&&(PER.find(x=>x[0]==k)||[])[1])||k;
 const escolha=l=>Array.from({length:l.escolher.n},(_,j)=>`<select data-tabesc="${esc(l.n)}" data-j="${j}" aria-label="Perícia ${j+1} de ${esc(l.n)}"><option value="">escolha a perícia…</option>${l.escolher.opts.map(k=>`<option value="${k}" ${l.picks[j]==k?'selected':''} ${l.picks.includes(k)&&l.picks[j]!=k?'disabled':''}>${esc(nomeSk(k))}</option>`).join('')}</select>`).join(' ');
 const celula=(l,i)=>l.escolher?escolha(l):l.ops?`<select data-tabo="${i}" data-rml aria-label="Quanto gastar em ${esc(l.n)}">${l.ops.map((o,j)=>`<option value="${j}" ${j==l.sel?'selected':''}>${o.pm?o.pm+' PM: ':''}${esc(o.rot)}</option>`).join('')}</select>`
  :l.cont?`<span style="white-space:nowrap"><button data-tabm="${i}" data-d="-1" aria-label="Diminuir">−</button><input data-rml data-tabc="${i}" type="number" min="0" value="${l.n2}" style="width:3.5em" aria-label="Vezes de ${esc(l.n)}"><button data-tabm="${i}" data-d="1" aria-label="Aumentar">+</button></span> = ${efeito(l)||'+0'}`:efeito(l);
 /* a tabela separa as linhas em grupos; o índice i (data-tabp) continua sendo a posição em L */
 const GRUPOS=['✅ Sempre valem','🎯 Dependem da situação','💧 Gastam PM, PV ou carga'];
 const grupo=l=>l.escolher?1:l.ops&&l.ops.every(o=>!o.pm)?1:l.ops||l.pm||l.custo||l.cena?2:l.cond||l.cont?1:0;
 /* a linha soma dados no dano? (noDano = janela só de dano) */
 const temDado=(l,noDano)=>[...(l.soDano||noDano?[l.bonus,...(l.ops||[]).map(o=>o.v)]:l.atq?[l.dbonus,l.leva,...(l.opsD||[]).map(o=>o.v),...(l.ops||[]).map(o=>o.dano)]:[])].some(v=>/\d*d\d+/.test(String(v||'')));
 const caixaX=(l,i,noDano)=>temDado(l,noDano)?` <label class="rmx" style="white-space:nowrap" title="Os dados desta linha são multiplicados no acerto crítico"><input type="checkbox" data-rml data-tmx="${i}"> ×crítico</label>`:'';
 const linha=(l,i,noDano)=>`<tr><td><input type="checkbox" data-rml data-tabp="${i}" ${l.on?'checked':''} ${l.escolher?'disabled':''} aria-label="Aplicar ${esc(l.n)}"></td><td><b>${esc(l.n)}</b>: ${celula(l,i)}${l.cond?` <small>(${esc(l.cond)})</small>`:''}${caixaX(l,i,noDano)}${l.troca?` <button data-tabred="${esc(l.n)}" title="Trocar a perícia" aria-label="Trocar a perícia de ${esc(l.n)}">✎</button>`:''}</td><td><small>${esc(l.fonte)}</small>${l.mid?` <button data-tabx="${esc(l.mid)}" aria-label="Excluir ${esc(l.n)}">✕</button>`:''}</td></tr>`;
 const html=(L,noDano)=>L.length?`<table class="rmtab">${GRUPOS.map((t,g)=>{const r=L.map((l,i)=>grupo(l)==g?linha(l,i,noDano):'').join('');
   return r?`<tr class="rmgr"><th colspan="3">${t}</th></tr>${r}`:''}).join('')}</table>`:'';
 const form=q=>`<details class="rmmac"><summary>➕ Adicionar linha à tabela</summary><label class="fld">Nome<input id="tm-n" type="text" maxlength="60"></label><label class="fld">Bônus (ex.: +2, +1d6, @car, @meio; vazio = só gasta PM)<input id="tm-b" type="text"></label>${q.tipo=='dano'||q.tipo=='atqdano'?`<label class="fld">Passos de dano${q.tipo=='atqdano'?' (com passos, a linha toda vale no dano)':''}<select id="tm-p">${[-2,-1,0,1,2,3].map(n=>`<option value="${n}" ${n?'':'selected'}>${n>0?'+'+n:n<0?'−'+-n:'nenhum'}</option>`).join('')}</select></label>`:''}<label class="fld">Custo em PM<input id="tm-pm" type="number" min="0" value="0"></label><label class="fld">Aparece em<select id="tm-e"><option value="${esc(q.chave)}">Só nesta rolagem</option><option value="${q.tipo=='atqdano'?'atq':q.tipo}">${{atq:'Todos os ataques',atqdano:'Todos os ataques',dano:'Todo dano',teste:'Todos os testes'}[q.tipo]}</option></select></label><button data-taba>Salvar linha</button></details>`;
 /* fim da cena (ou do dia): desliga o que estava ativo e zera os contadores */
 const DIA=['Sequência Dedutiva','Agrilhoar os Caídos'];
 function fimCena(f,dia){
  if(dia)delete f.pexdia;delete f.sentDobra;
  Object.keys(f.tabp||{}).forEach(k=>{if(k.startsWith('cena|'))delete f.tabp[k]});delete f.tabpend;
  Object.keys(f.tabn||{}).forEach(n=>{if(dia||!DIA.includes(n))delete f.tabn[n]});
  (f.ef||[]).forEach(e=>{if(e.cena)e.on=false})}
 /* Clérigo e variantes */
 g('Erudição',todas,0,'limite: Inteligência',null,OP((f,D)=>seq(Math.max(1,+((D.atr||{}).int)||1),k=>({pm:k,v:2*k,rot:'+'+2*k}))));
 g('Dizimar infiéis','atq',0,'área curta, com Abençoar Arma · 2 PM',corpo,{pm:2,nota:'compare com a Defesa de cada criatura no alcance'});
 g('Arma Divina','atq',0,'com Abençoar Arma',null,{nota:'a arma ganha o encanto sagrado ou profano'});
 g('Cólera Divina','dano',0,'dentro da aura',null,OP((f)=>seq(Math.min(5,1+mais(nv(f,'Frade'),4)),k=>({pm:2*k,v:k,rot:'+'+k})),{cena:true}));
 return {soNatural,fimCena,temBonus:n=>(T[n]||[]).some(r=>/(^| )(atq|dano)( |$)/.test(r[0])),linhas:(f,q)=>q&&q.tipo=='atqdano'?[...juntas(f,q),...manuais(f,{tipo:'atq',chave:q.chave}).map(l=>({...l,atq:true,ids:[l.id]})),...manuais(f,{tipo:'dano',chave:q.chaveD}).map(l=>({...l,soDano:true,ids:[l.id]}))]:comAuto(f,q),conta,html,form,efeito,maxCirc,nomes:[...new Set([...Object.keys(T),...Object.entries(window.EMG?EMG.E:{}).map(([n,d])=>d.de||n)])]};
})();

/* Poderes de defesa que ligam e desligam: viram linhas em “Efeitos e modificadores” (desligadas; o PM é gasto à parte) */
(function(){
 const LIGA={'Pilar de Heredrimm':{rot:'2 PM, deslocamento pela metade',def:2,rd:5},'Pele de Diamante':{rot:'3 PM; no 13º, +2 PM: Defesa 5 e RD 10',def:2,rd:5}};
 const d0=window.derive;if(typeof d0!='function')return;
 function sync(f){
  if(!f||!Array.isArray(f.pod))return;
  for(const [n,p] of Object.entries(LIGA)){
   const tem=f.pod.some(x=>x.n==n&&x.on!==false),ja=f.efpod&&f.efpod[n];
   if(tem&&!ja){(f.efpod||(f.efpod={}))[n]=1;f.ef=f.ef||[];for(const a of ['def','rd'])f.ef.push({n:n+' ('+p.rot+')',alvo:a,v:p[a],on:false,cena:true,pod:n})}
   else if(!tem&&ja){delete f.efpod[n];f.ef=(f.ef||[]).filter(e=>e.pod!=n)}}}
 window.derive=function(f){try{sync(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
})();
