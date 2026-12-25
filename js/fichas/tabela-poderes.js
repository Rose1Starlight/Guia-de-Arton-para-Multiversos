/* Tabela “Aplicar | Nome | Fonte” da janela de rolagem: bônus simples (valor fixo) dos poderes da ficha.
   Sem condição = já vem marcado; com condição = vem desmarcado. A marcação fica salva na ficha, por rolagem. */
const TABP=(()=>{
 const T={},add=(nomes,...r)=>nomes.split('|').forEach(n=>(T[n]=T[n]||[]).push(...r));
 /* [alvos separados por espaço, valor, condição, filtro de arma] ; alvos: atq dano ame mult ou chave de perícia */
 const arco=/arco/i,fogo=/pistola|mosquete|garrucha|arcabuz|bacamarte|canh|traque/i,espada=/espada|sabre|montante|florete|cimitarra|katana|gládio/i,
  lanca=/azagaia|lança|tridente/i,machado=/machad|martel|marreta|picareta/i,natural=/desarmado|mordida|garra|chifre|cauda|marrada/i,corpo=w=>w.sk!='pont';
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
 add('Ossos Afiados',['dano',2,'arma natural ou desarmado',natural],['inti',2]);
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
 const g=(nome,alvos,v,cond,arma,x)=>nome.split('|').forEach(n=>(T[n]=T[n]||[]).push([alvos,v,cond,arma,x]));
 const PM=n=>({pm:n}), CENA=n=>({pm:n,cena:true});
 /* combate */
 g('Ataque Poderoso','atq',-2,'ataque poderoso',corpo); g('Ataque Poderoso','dano',5,'ataque poderoso',corpo);
 g('Estilo de Duas Armas|Ambidestria (Guerreiro)|Ambidestria (Caçador)','atq',-2,'atacando com duas armas');
 g('Disparo Rápido','atq',-2,'ataque adicional',disparo);
 g('Combate Defensivo','atq',-2,'combate defensivo');
 g('Na Mosca','dano',dado,'',dist,PM(1));
 g('Golpe Poderoso','dano',dado,'corpo a corpo ou arremesso',null,PM(1));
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
 g('Investida Imprudente','dano','1d12','em investida');
 g('Golpe no Joelho','passo ame',1,'contra criatura maior no mesmo espaço',corpo);
 g('Grudar o Cano','passo',1,'alvo adjacente',fogo);
 g('Feroz','dano',2,'corpo a corpo ou arremesso'); g('Feroz','dano',2,'+2 após sofrer dano (total +4)');
 g('Escavador','dano',1,'',/picareta/i); g('Arsenal do Oceano','atq',2,'',/arpão|rede|tridente/i); g('Lanceiro','atq dano',2,'',/lança(?! montada| de justa)/i);
 g('Armas da Selvageria','dano',2,'arma natural',natural);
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
 const golpe=(f,D,q)=>seq(1+mais(nv(f,'Paladino'),4),(k,i)=>{const d=k+'d8',c=D.atr.car,pm=2+i;
   return q.tipo=='atq'?{pm,v:c,dano:'+'+d,rot:`${c>=0?'+':''}${c} no ataque e +${d} no dano`}:{pm,v:d,rot:`+${d} no dano`}});
 g('Golpe Divino','atq dano',0,'',corpo,OP(golpe));
 g('Ataque Furtivo','dano',(w,D,f)=>Math.ceil(nv(f,'Ladino')/2)+'d6','alvo desprevenido ou flanqueado, 1/rodada');
 g('Fúria','atq dano',0,'',corpo,OP((f)=>seq(1+mais(nv(f,'Bárbaro'),5),(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Duelo','atq dano',0,'contra o oponente do duelo',null,OP((f)=>seq(1+mais(nv(f,'Cavaleiro'),5,2),(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 const MARCA=['1d4','1d8','1d12','2d8','2d10'];                                   /* tabela do caçador (livro básico) */
 g('Marca da Presa','dano',0,'contra a presa marcada',null,OP((f)=>seq(Math.min(5,1+mais(nv(f,'Caçador'),4)),(k,i)=>({pm:k,v:MARCA[i],rot:'+'+MARCA[i]})),{cena:true}));
 g('Inspiração',todas+' luta pont',0,'música do bardo',null,OP((f)=>seq(1+mais(nv(f,'Bardo'),4),(k,i)=>({pm:2+2*i,v:1+i,rot:'+'+(1+i)})),{cena:true}));
 g('Baluarte',res,0,'até o próximo turno (Defesa à parte)',null,OP((f)=>seq(1+mais(nv(f,'Cavaleiro'),4),k=>({pm:k,v:2*k,rot:'+'+2*k}))));
 g('Audácia',todas,attr('car'),'',null,PM(2));
 g('Orgulho',todas,0,'',null,OP((f,D)=>seq(D.atr.car,k=>({pm:k,v:2*k,rot:'+'+2*k}))));
 /* +2 por PM em perícias: a lista de perícias de cada um é conferida por quem joga */
 g('Caminho Suave|Erudição|Façanha Atlética|Charme',todas,0,'só nas perícias do poder',null,OP(()=>seq(5,k=>({pm:k,v:2*k,rot:'+'+2*k}))));
 g('Combate Elemental','dano',0,'até o círculo máximo de magia',null,OP(()=>seq(5,k=>({pm:k,v:k+'d6',rot:'+'+k+'d6'}))));
 g('Ajuste de Mira|Pedra de Amolar','dano',0,'com a arma preparada',null,OP(()=>seq(5,k=>({pm:k,v:k,rot:'+'+k})),{cena:true}));
 g('Especialista',todas,(w,D)=>D.treino,'perícia escolhida e treinada',null,PM(1));
 /* crescem sozinhos com nível ou atributo */
 g('Instinto Selvagem','dano perc refl',(w,D,f)=>{const n=nv(f,'Bárbaro');return n<3?0:1+mais(n,6,3)},'');
 g('Arqueiro (Caçador)','dano',(w,D,f)=>Math.min(D.atr.sab,nv(f,'Caçador')),'',dist);
 g('Arqueiro (Guerreiro)','dano',(w,D,f)=>Math.min(D.atr.sab,nv(f,'Guerreiro')),'',dist);
 g('Esgrimista (Bucaneiro)','dano',(w,D,f)=>Math.min(D.atr.int,nv(f,'Bucaneiro')),'arma leve ou ágil',corpo);
 g('Esgrimista (Guerreiro)','dano',(w,D,f)=>Math.min(D.atr.int,nv(f,'Guerreiro')),'arma leve ou ágil',corpo);
 g('Trincado','dano',attr('con'),'',desarm);
 g('Aquecimento','atq',(w,D,f)=>Math.min(D.atr.con,nv(f,'Lutador')),'após aquecer',desarm);
 g('Explorador','acro atle furt perc sobr',attr('sab',1),'no terreno escolhido');
 /* dados extras e bônus de situação */
 g('Escaramuça','dano','1d8','após mover 6m'); g('Escaramuça','refl',2,'após mover 6m');
 g('Escaramuça Superior','dano','1d12','no lugar da Escaramuça'); g('Escaramuça Superior','refl',5,'no lugar da Escaramuça');
 g('Executor','dano','1d6','alvo com menos da metade dos PV');
 g('Matador de Monstros','dano','1d10','criatura Grande ou maior');
 g('Fúria Elemental','dano','1d12','em fúria');
 g('Último Sangue','dano',dado,'contra criatura sangrando');
 g('Enigma do Aço','atq',5,'com arma mundana'); g('Enigma do Aço','dano',w=>{const d=dado(w);return d?'2'+d.slice(1):''},'com arma mundana');
 g('Talho Tenebroso','dano','1d8','arma de corte',corpo,PM(1));
 g('Investida Sagrada','dano','1d8','em investida montada',null,PM(1));
 g('Inexpugnável',res,2,'com armadura pesada'); g('Herói do Povo',res,2);
 g('Armas da Cavalaria','atq dano',2,'',/espada longa|bastarda|montada|justa|maça|alabarda/i);


 /* ---- bônus diretos que faltavam ---- */
 g('Golpe Cruel','ame',1,'',desarm); g('Golpe Violento','mult',1,'',desarm);
 g('Dançar nas Cordas','atq dano',5,'no lugar do Ataque Acrobático');
 g('Julgamento Divino: Vindicação','atq',0,'contra o inimigo julgado',null,OP((f)=>seq(1+Math.floor(nv(f,'Paladino')/5),(k,i)=>({pm:2+i,v:1+i,rot:'+'+(1+i)+' no ataque'})),{cena:true}));
 g('Julgamento Divino: Vindicação','dano',0,'contra o inimigo julgado',null,OP((f)=>seq(1+Math.floor(nv(f,'Paladino')/5),k=>({pm:1+k,v:k+'d8',rot:'+'+k+'d8 no dano'})),{cena:true}));
 g('Julgamento Divino: Coragem','atq',2,'contra o inimigo de maior ND',null,CENA(2));
 g('Ladainha de Combate','atq dano',0,'dentro da aura',null,OP((f)=>seq(1+mais(nv(f,'Santo'),4),(k,i)=>({pm:2+2*i,v:1+i,rot:'+'+(1+i)})),{cena:true}));
 g('Postura de Combate: Aríete Implacável','atq',0,'em investida',null,OP(()=>seq(4,(k,i)=>({pm:2+2*i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Postura de Combate: Armamento Pesado','dano fort',0,'arma de duas mãos',null,OP(()=>seq(4,(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Golpe Elemental','dano',0,'sob Inspiração, ao acertar',corpo,OP((f)=>seq(1+Math.floor(nv(f,'Bardo')/4),k=>({pm:k,v:k+'d6',rot:'+'+k+'d6'}))));
 g('Dança Marcial','acro enga',0,'Enganação: para fintar',null,OP((f)=>seq(1+mais(nv(f,'Lutador'),5),(k,i)=>({pm:2+i,v:2+i,rot:'+'+(2+i)})),{cena:true}));
 g('Truques de Capa','refl vont '+car,5,'com a capa',null,PM(2));
 g('Sacrifício','dano',0,'gaste o PV na ficha à mão',corpo,OP(()=>seq(4,k=>({pm:0,v:k+'d10',rot:'+'+k+'d10, perde '+5*k+' PV'}))));
 /* ---- acumulam: o contador diz quantas vezes; bônus = vezes × por, até o limite ---- */
 const AC=(por,lim,x)=>({acum:{por,lim},...x});
 g('Sanguinário','dano',0,'10+ de dano causado',null,AC(1,(f,D)=>D.atr.for));
 g('Sequência de Golpes','atq dano',0,'mesmo alvo neste turno',corpo,AC(1,(f,D)=>D.atr.for));
 g('Sucesso Atrai Sucesso','dano',0,'acertos críticos',null,AC(2,(f,D)=>D.atr.car,{pm:2}));
 g('Sangue dos Inimigos','atq dano',0,'em fúria: críticos e quedas',null,AC(1,f=>nv(f,'Bárbaro')));
 g('Até Acertar','atq dano',0,'erros no mesmo oponente',desarm,AC(2,()=>99));
 g('Estudar o Adversário','atq',0,'erros no mesmo alvo',null,AC(2,()=>99));
 g('Sequência Especial','atq dano',0,'armas diferentes (limite maior: linha manual)',null,AC(1,()=>2,{pm:2}));
 g('Sequência Destruidora','dano',0,'ataques certos, só no último',null,AC(4,()=>99,{pm:2}));
 g('Combinação: Chute Circular','dano',0,'contagem de combinações',null,AC(1,()=>10,{dado:'d6'}));
 g('Voadora','dano',0,'cada 3m até o oponente',desarm,AC(1,f=>nv(f,'Lutador'),{dado:'d6',pm:2,uso:true}));

 /* valor de um contador (acumula) */
 function conta(l,n){l.n2=Math.max(0,Math.floor(+n||0));const v=Math.max(0,Math.min(l.n2*l.por,l.lim));l.bonus=v?(l.dado?'+'+v+l.dado:v):0}
 /* linhas que valem para esta rolagem */
 function linhas(f,q){
  const out=[],visto=new Set();
  if(!f||!q)return out;
  const lista=typeof fontes=='function'?fontes(f).map(x=>x.o):(f.pod||[]);
  for(const o of lista){
   const n=o&&o.n;
   if(!T[n]||visto.has(n)||o.on===false||(o.au&&o.au.length))continue;   /* já calculado pela automação da ficha */
   visto.add(n);
   let D=null,k=0;
   for(const [alvos,v,cond,arma,x] of T[n]){
    const i=k++,a=alvos.split(' ');
    if(arma&&q.w&&!(arma instanceof RegExp?arma.test(q.w.n):arma(q.w)))continue;
    const alvo=q.tipo=='atq'?a.filter(y=>y=='atq'||y=='ame'||y==q.w.sk):q.tipo=='dano'?a.filter(y=>y=='dano'||y=='mult'||y=='passo'):a.filter(y=>y==q.sk||(y=='ofic'&&/of[ií]cio/i.test(q.nome||'')));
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
     if(typeof sel=='number'){const j=Math.min(sel,ops.length-1);out.push({...base,id,cena,fixo:j,bonus:ops[j].v,leva:ops[j].dano,levaTipo:ops.some(p=>p.dano),pm:0,on:true,cond:'ativo'})}
     else out.push({...base,id,cena,ops,sel:0,bonus:ops[0].v,pm:ops[0].pm,levaTipo:ops.some(p=>p.dano),on:false,cond:[cond,cena?'dura a cena':''].filter(Boolean).join(' · ')});
     continue}
    const val=typeof v=='function'?v(q.w,D||(D=derive(f)),f):v;
    const soma=alvo.some(y=>y!='ame'&&y!='mult'&&y!='passo'),bonus=soma?(typeof val=='string'&&val?'+'+val:val):0;
    const ame=alvo.includes('ame')?val:0,mult=alvo.includes('mult')?val:0,passo=alvo.includes('passo')?val:0;
    if(!bonus&&!ame&&!mult&&!passo)continue;
    const cena=!!(x&&x.cena),pm=x?x.pm:0;
    const id=cena?'cena|'+n:q.chave+'|'+n+'|'+i,m=marc[id];
    out.push({...base,id,bonus,ame,mult,passo,cena,pm:cena&&m?0:pm,cond:[cond,cena?(m?'ativo':'dura a cena'):''].filter(Boolean).join(' · '),
     on:cena?!!m:pm?false:m!==undefined?m:!cond});
   }
  }
  return out;
 }
 /* VTT: ataque e dano saem na mesma janela. Junta as duas listas (o mesmo poder vira uma linha só, com o PM cobrado uma vez) */
 function juntas(f,q){
  const A=linhas(f,{tipo:'atq',w:q.w,chave:q.chave}),Dn=linhas({...f,tabpend:{}},{tipo:'dano',w:q.w,chave:q.chaveD});
  const out=A.map(l=>({...l,atq:true,ids:[l.id]})),livre=out.slice();
  for(const d of Dn){
   const j=livre.findIndex(l=>l.n==d.n);
   if(j<0){out.push({...d,soDano:true,ids:[d.id]});continue}
   const l=livre.splice(j,1)[0];l.ids.push(d.id);l.mult+=d.mult;l.passo+=d.passo;l.ame=Math.max(l.ame,d.ame);
   l.cond=[...new Set([l.cond,d.cond].filter(Boolean))].join(' · ');
   if(!l.levaTipo){if(d.ops){l.opsD=d.ops}else l.dbonus=d.bonus}
   l.pm=Math.max(l.pm,d.pm);l.on=l.on&&d.on;
  }
  return out;
 }
 /* linhas criadas à mão (f.tabm): valem para uma rolagem específica (chave) ou para todo ataque / dano / teste */
 function manuais(f,q){
  return ((f&&q&&f.tabm)||[]).filter(x=>x.esc==q.chave||x.esc==q.tipo).map(x=>{const id=q.chave+'|m|'+x.id,m=(f.tabp||{})[id];
   return {id,mid:x.id,n:x.n,bonus:rmNorm(x.b).v||'',ame:0,mult:0,pm:x.pm,cond:'',on:x.pm?false:m!==undefined?m:true,fonte:'Manual'}})}   /* com custo em PM nunca vem marcada */
 const sinal=x=>typeof x=='string'?x.replace(/-/g,'−'):x?(x>0?'+':'−')+Math.abs(x):'';
 const efeito=l=>{if(l.ops)return l.ops[l.sel].rot+', '+l.ops[l.sel].pm+' PM';
  let b=sinal(l.bonus);
  if(l.atq){const d=l.levaTipo?l.leva:l.dbonus;b=[b&&b+' no ataque',d?sinal(d)+' no dano':''].filter(Boolean).join(', ')}
  else if(l.soDano&&b)b+=' no dano';
  return [b,l.ame?'ameaça +'+l.ame:'',l.mult?'mult. +'+l.mult:'',l.passo?'dano +'+l.passo+' passo':'',l.pm?l.pm+' PM':''].filter(Boolean).join(', ')};
 const celula=(l,i)=>l.ops?`<select data-tabo="${i}" data-rml aria-label="Quanto gastar em ${esc(l.n)}">${l.ops.map((o,j)=>`<option value="${j}" ${j==l.sel?'selected':''}>${o.pm} PM: ${esc(o.rot)}</option>`).join('')}</select>`
  :l.cont?`<span style="white-space:nowrap"><button data-tabm="${i}" data-d="-1" aria-label="Diminuir">−</button><input data-rml data-tabc="${i}" type="number" min="0" value="${l.n2}" style="width:3.5em" aria-label="Vezes de ${esc(l.n)}"><button data-tabm="${i}" data-d="1" aria-label="Aumentar">+</button></span> = ${efeito(l)||'+0'}`:efeito(l);
 const html=L=>L.length?`<table style="width:100%;border-collapse:collapse;margin:8px 0;text-align:left"><tr><th>Aplicar</th><th>Nome</th><th>Fonte</th></tr>${L.map((l,i)=>`<tr style="border-top:1px solid #8884"><td><input type="checkbox" data-rml data-tabp="${i}" ${l.on?'checked':''} aria-label="Aplicar ${esc(l.n)}"></td><td><b>${esc(l.n)}</b>: ${celula(l,i)}${l.cond?` <small>(${esc(l.cond)})</small>`:''}</td><td><small>${esc(l.fonte)}</small>${l.mid?` <button data-tabx="${esc(l.mid)}" aria-label="Excluir ${esc(l.n)}">✕</button>`:''}</td></tr>`).join('')}</table>`:'';
 const form=q=>`<details class="rmmac"><summary>➕ Adicionar linha à tabela</summary><label class="fld">Nome<input id="tm-n" type="text" maxlength="60"></label><label class="fld">Bônus (ex.: +2, +1d6, @car, @meio; vazio = só gasta PM)<input id="tm-b" type="text"></label><label class="fld">Custo em PM<input id="tm-pm" type="number" min="0" value="0"></label><label class="fld">Aparece em<select id="tm-e"><option value="${esc(q.chave)}">Só nesta rolagem</option><option value="${q.tipo}">${{atq:'Todos os ataques',dano:'Todo dano',teste:'Todos os testes'}[q.tipo]}</option></select></label><button data-taba>Salvar linha</button></details>`;
 return {linhas:(f,q)=>q&&q.tipo=='atqdano'?[...juntas(f,q),...manuais(f,{tipo:'atq',chave:q.chave}).map(l=>({...l,atq:true,ids:[l.id]})),...manuais(f,{tipo:'dano',chave:q.chaveD}).map(l=>({...l,soDano:true,ids:[l.id]}))]:[...linhas(f,q),...manuais(f,q)],conta,html,form,efeito,nomes:Object.keys(T)};
})();
