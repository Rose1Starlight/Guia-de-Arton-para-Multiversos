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
 g('Ataque Furtivo','dano',(w,D,f)=>Math.ceil(nv(f,'Ladino')/2)+(((f.inv||[]).find(i=>i.id==w.id)||{}).enc||[]).reduce((d,n)=>/^Assassina/.test(n)?'d8':d,'d6'),'alvo desprevenido ou flanqueado, 1/rodada');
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
 g('Magificação','atq dano',esc4('Magimarcialista',2,5,0),'com carga arcana e marcial');
 g('Paixão: Lealdade','atq dano',duelo,'Paixão evocada');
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
 g('Aura Vingadora','dano','1d6','aura ativa, 1/rodada (luz)',corpo);
 g('Imolação Sagrada','dano','1d6','fogo',corpo,CENA(1));
 g('Aspecto do Verão','dano','1d6','arma em chamas',null,CENA(1));
 g('Saliva Corrosiva','dano','1d6','',/mordida/i); g('Saliva Corrosiva','dano','1d6','arma coberta de saliva',w=>!/mordida/i.test(w.n));
 g('Cobrir de Pólvora','dano','1d6','alvo coberto de pólvora (fogo)');
 g('Bravado Magimarcial','dano','1d6','gastando 1 carga arcana');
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
 g('Nome na Arena',car,2,'após passar no teste de Luta');
 g('Senescal',todas,(w,D)=>D.nivel>=17?4:D.nivel>=11?3:D.nivel>=5?2:1,'ação de base, domínio ou negócio');
 g('Convicção Ambiciosa',todas,2,'lutando em desvantagem');
 g('Cancioneiro da Esperança',todas,2,'durante a canção');
 g('Missa: Superar as Limitações',todas+' luta pont','1d6','um único teste');
 g('Esforçado',todas,2,'teste estendido');
 g('Amo',todas,-2,'amo presente em perigo ou sob condição');
 g('Determinação Inabalável',res,2,'com metade dos PV ou menos');
 g('Paixão: Hospitalidade',res,duelo,'dentro da aura');
 g('Lâminas Guardiãs',res,2,'duas armas, inimigo no alcance');
 g('Agrilhoar os Caídos',res,0,'espíritos acumulados',null,AC(2,(f,D)=>Math.max(2,2*Math.max(D.atr.int,D.atr.car))));
 g('Dança Defensiva',res,5,'gastando 1 carga marcial');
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
 g('Postura de Combate: Muralha Intransponível','refl',0,'com escudo',null,OP(()=>seq(4,(k,i)=>({pm:2+2*i,v:1+i,rot:'+'+(1+i)})),{cena:true}));

 /* ---- 3ª leva: Mitos, distinções e outros pacotes ---- */
 const pat=D=>D.nivel>=17?3:D.nivel>=11?2:D.nivel>=5?1:0;                     /* patamar acima de iniciante */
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
 g('Técnica Avançada','passo',1,'Escola de Tiro',fogo); g('Técnica Avançada','dano',3,'Escola Clássica (total +5)',corpo);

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
 g('Crítico Brutal','mult',1,'corpo a corpo ou arremesso');
 g('Presas Afiadas','ame',2,'arma natural',natural);
 g('Investida Convicta','atq dano',attr('car'),'em investida',null,PM(1));
 g('Mago Vermelho','atq dano',(w,D,f)=>{const n=nv(f,'Bardo');return 1+(n>=6)+(n>=10)+(n>=14)},'arma leve ou ágil',leve);
 g('Bravata Imprudente','atq ame',2,'após vencer com a restrição');
 g('Suporte de Tropas','atq',2,'flanqueando (soma aos +2 do flanqueio)',corpo);
 g('Música: Marcha Vitoriosa','dano',0,'+1 a cada 10 em Atuação',null,AC(1,()=>10));
 g('Exército de Um Grupo Só','atq',0,'aliados no bando',null,AC(2,()=>99));

 /* ---- 5ª leva: rolar dois dados, somar atributo, dados extras e rerrolagens ----
    x.vant = 1 rola dois e usa o melhor · -1 usa o pior   x.rr = rerrola dados de dano até esse valor   x.rr20 = o mesmo no d20 */
 const V=(n,alvos,cond,pm,x)=>g(n,alvos,0,cond,null,{vant:1,pm:pm||0,...x});
 gEsc('Foco em Perícia',1,todas.split(' '),0,'',{vant:1,pm:1});
 V('Familiar Corvo','mist vont','',1);
 V('Duas Cabeças','vont','',1);
 V('Dupla Inteligência',todas+' atr','teste de Inteligência',2,{quando:(f,D,q)=>q.sk?(D.sk[q.sk]||{}).at=='int':q.nome=='Inteligência'});
 V('Pé de Coelho',todas,'perícia de Destreza',1,{quando:(f,D,q)=>(D.sk[q.sk]||{}).at=='des'});
 V('Dois Como Um','atle cava inic luta perc pont refl atq','montado',2);
 V('Mestre Assassino','atq','contra a criatura analisada (Assassinar)',2);
 V('Programação de Combate','atq','modo ativo (ativar custa 3 PM, à parte)',0);
 V('Mestre dos Sussurros','inve enga','interrogar ou intriga',0);
 V('Velocista da Planície','atle','correr ou saltar',0);
 V('Discurso Conciliador','dipl','para mudar atitude',0);
 V('Pedra Filosofal','fort','de posse da pedra',0);
 V('Herança de Skerry','ofic','',1);
 V('Controlar Licantropia','vont','para impedir a transformação',0);
 V('Ajuntamento Escamoso',res,'só você é afetado e sem dano',0);
 V('Linhagem Distinta',todas,'junto com Orgulho (dobra o bônus dele à mão)',5);
 g('Canção da Melancolia','vont',0,'contra efeito mental',null,{vant:-1});

 g('Engenhosidade (Kliren)',todas,soma('int'),'',null,PM(2));
 g('Escapada Criativa',res,soma('int'),'',null,PM(2));
 g('Corpo Fechado',res,soma('con'),'',null,PM(1));
 g('Vaso do Espírito',res,soma('car'),'',null,PM(1));
 g('Beleza Protetora',res+' luta',soma('car'),'resistência ou contra manobra',null,PM(1));
 g('Jogada Decisiva',todas+' luta pont atq atr',(w,D)=>D.nivel,'1 vez por dia',null,PM(3));
 g('Aura Sagrada',res,soma('car'),'dentro da aura',null,CENA(1));
 g('Marquês',res,soma('car'),'Caminho do Governante');
 g('Cavaleiro das Paixões','atr',5,'teste para usar uma Paixão');

 const faces=w=>{const d=dado(w);return d?d.slice(1):''};
 g('Piqueiro','dano',w=>faces(w)&&'2'+faces(w),'reação contra quem investiu (arma alongada)',corpo,PM(1));
 g('Verdugo da Morte','dano',dado,'arma de corte, alvo sangrando ou morto-vivo, 1/rodada',corpo,PM(1));
 g('Assassinar','dano',(w,D,f)=>T['Ataque Furtivo'][0][1](w,D,f),'dobra o Ataque Furtivo: marque os dois',null,PM(3));
 g('Destruidor (Bárbaro)|Destruidor (Guerreiro)','dano',0,'arma de duas mãos: rerrola 1 e 2',corpo,{rr:2});
 g('Espírito dos Equinócios',todas+' luta pont atq dano atr',0,'até o fim da cena: rerrola 1',null,{rr:1,rr20:1,pm:4,cena:true});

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
  'Prata':[['dano',2,'contra espíritos e mortos-vivos']]};
 /* ---- itens do inventário: [nome, alvos, valor, condição, tipo] · tipo: 'eq' vestido/empunhado (marcado se equipado) ·
    'uso' ferramenta ou consumível (sempre desmarcado) · 'arma' vale só atacando com o próprio item · 'man' manobra com a arma equipada ---- */
 const CAR='ades atua dipl enga inti joga',RES='fort refl vont',SAB='ades cura intu perc reli sobr vont';
 const I=[];
 const it=(tipo,nome,alvos,v,cond,filtro)=>I.push({tipo,nome,alvos,v,cond:cond||'',filtro});
 const vest=(...a)=>it('eq',...a),uso=(...a)=>it('uso',...a),arm=(...a)=>it('arma',...a),man=(...a)=>it('man',...a);
 /* acessórios e itens mágicos */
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
 /* penalidades que o item impõe */
 const pes=f=>((f.prof&&f.prof.arm)||[]).includes('pes');
 vest('Elmo leve','inic perc',(D,f)=>pes(f)?0:-2); vest('Elmo pesado','inic perc',(D,f)=>pes(f)?-2:-5);
 vest('Serrilheira','dipl enga',-2);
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
 /* armas com bônus em manobra */
 man('Chicote','luta',2,'derrubar ou desarmar'); man('Corrente de espinhos','luta',2,'derrubar ou desarmar');
 man('Khopesh','luta',2,'derrubar'); man('Mordida do diabo','luta',2,'agarrar ou desarmar'); man('Bico de corvo','luta',2,'derrubar ou quebrar');
 man('Desmontador','luta',2,'agarrar, derrubar ou empurrar'); man('Malho','luta',2,'derrubar ou empurrar'); man('Mangual','luta',2,'desarmar');
 man('Tan-korak','luta',2,'derrubar ou desarmar'); man('Tetsubo','luta',2,'derrubar ou empurrar'); man('Tridente','luta',2,'derrubar');
 man('Neko-te','atle',2,'escalar'); man('Adaga','ladi',5,'para ocultar a adaga');

 const nz=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function daItem(f,q){
  const out=[],marc=f.tabp||{};
  I.forEach((r,i)=>{
   const k=nz(r.nome),ach=(f.inv||[]).filter(x=>{const n=nz(x.n);return n==k||n.startsWith(k+' ')});
   const o=ach.find(x=>x.eq)||ach[0];
   if(!o||(o.au&&o.au.length))return;                     /* a automação da ficha já soma */
   if((r.tipo=='arma'||r.tipo=='man')&&!ach.some(x=>x.eq))return;
   const a=r.alvos.split(' ');let alvo;
   if(q.tipo=='teste'){if(!a.includes(q.sk))return;alvo=q.sk}
   else{alvo=q.tipo=='atq'?'atq':'dano';if(!a.includes(alvo))return;
    if(r.tipo=='arma'&&!ach.some(x=>x.id==q.w.id))return;
    if(r.filtro&&!r.filtro(q.w))return}
   const v=typeof r.v=='function'?r.v(derive(f),f):r.v;if(!v)return;
   const cond=r.cond||(r.tipo=='eq'&&!o.eq?'se estiver usando':r.tipo=='uso'?'com o item':'');
   const id=q.chave+'|i|'+r.nome+'|'+i,m=marc[id];
   out.push({n:o.n,ame:0,mult:0,passo:0,bonus:typeof v=='string'?'+'+v:v,pm:0,cond,fonte:'Item',id,on:m!==undefined?m:!cond})});
  return out;
 }
 const itemDe=(f,w)=>(f.inv||[]).find(i=>i.id==w.id);
 /* nomes dos encantos e materiais do item, na forma base (“Flamejante”, “Prata”…) */
 const extrasDe=it=>[...(it.enc||[]).map(n=>[String(n).replace(/\s*\(.*?\)\s*$/,''),'Encanto']),
  ...(it.mel||[]).flatMap(m=>(Array.isArray(m.mats)?m.mats:m.mat?[m.mat]:[]).map(x=>[String(x).split(' — ')[0],'Material']))];
 function daArma(f,q){
  const out=[],marc=f.tabp||{};
  const poe=(n,alvo,v,cond,pm,fonte,i,fixo)=>{
   const id=q.chave+'|w|'+n+'|'+i,m=marc[id],l={n,ame:0,mult:0,passo:0,bonus:0,pm:pm||0,cond,fonte,id,on:pm?false:m!==undefined?m:!cond||!!fixo};
   if(alvo=='passo')l.passo=v;else l.bonus=typeof v=='string'?'+'+v:v;
   out.push(l)};
  const sit=(n,v,cond,i)=>poe(n,'atq',v,cond,0,'Situação',i);
  if(q.tipo=='atq'||q.tipo=='dano'){
   const it=itemDe(f,q.w);
   if(it)for(const [n,fonte] of extrasDe(it))(ARMA[n]||[]).forEach(([alvo,v,cond,pm,fixo],i)=>{
    if(q.tipo=='atq'?alvo!='atq':alvo=='atq')return;
    poe(n,alvo,v,cond,pm,fonte,i,fixo)});
  }
  if(q.tipo=='atq'){
   const tem=n=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
   if(corpo(q.w)){
    if(!q.vtt)sit('Flanqueando',2,'aliado do lado oposto; no VTT já entra sozinho',0);
    sit('Investida',2,'em investida',1);
    sit('Atacando caído',-5,'você está caído',2)}
   else if(!tem('Disparo Preciso'))sit('Alvo em corpo a corpo',-5,'atirando em quem está engajado',3);
  }
  /* manobra (teste de Luta) com arma Equilibrada */
  if(q.tipo=='teste'&&q.sk=='luta'&&(f.inv||[]).some(i=>i.eq&&(i.mel||[]).some(m=>m.n=='Equilibrada')))
   poe('Equilibrada','atq',2,'em manobra com a arma equilibrada',0,'Melhoria',0);
  return [...out,...daItem(f,q),...daMagia(f,q)];
 }

 /* ---- ✨ magias de bônus: aparecem se a magia está no repertório da ficha ou se a ficha recebeu o efeito (js/fichas/efeitos-magia.js).
    [nome, [[alvos, valor, condição, filtro de arma]], valor máximo escolhível (aprimoramentos)] ---- */
 const SKS=todas+' luta pont',CARS='ades atua dipl enga joga';
 const MAG=[
  ['Bênção',[['atq dano',1,'']],5],
  ['Oração',[[SKS+' atq dano',2,'']],5],
  ['Arma Mágica',[['atq dano',1,'não soma com outro bônus de encanto']],5],
  ['Arma Mágica: dano elemental',[['dano','1d6','aprimoramento +2 PM: ácido, eletricidade, fogo ou frio']]],
  ['Arma Mágica: dano elemental maior',[['dano','2d6','no lugar do +1d6']]],
  ['Arma de Jade',[['atq dano',1,'não soma com outro encanto'],['atq dano',1,'dobro: contra espíritos']]],
  ['Arsenal de Allihanna',[['atq dano',1,'com a arma invocada']]],
  ['Heroísmo',[['atq dano',4,'contra o inimigo de maior ND']]],
  ['Piscar',[['atq',2,'25% de chance de não afetar o alvo']]],
  ['Percepção Rubra',[['atq refl',1,'']]],
  ['Punho de Mitral',[['atq ame',1,'ataque desarmado, mão livre',desarm]]],
  ['Transformação de Guerra',[['atq dano',6,'corpo a corpo',corpo]]],
  ['Manto do Cruzado',[['dano','2d8','Manto de Luz (luz)',corpo]]],
  ['Euforia de Valkaria',[['atq',1,'lutando em desvantagem']]],
  ['Perdição (em você)',[['atq dano',-1,'']],5],
  ['Oração inimiga (em você)',[[SKS+' atq dano',-2,'']],5],
  ['Proteção Divina',[[res,2,'']],5],
  ['Proteção Contra Magia',[[res,5,'contra magias']]],
  ['Dispersar as Trevas',[[res,4,'']]],
  ['Aura Divina',[[res,10,'devoto da mesma divindade'],[res,5,'não devoto']]],
  ['Primor Atlético',[['atle',10,'']]],
  ['Invisibilidade',[['furt',10,'contra ouvir']]],
  ['Aviso (alerta)',[['inic perc',5,'próximo teste']]],
  ['Escapatória de Hyninn',[['refl ladi',5,'Ladinagem: desarmar armadilhas']]],
  ['Disfarce Ilusório',[['enga',10,'para disfarce']]],
  ['Metamorfose',[['enga',20,'para disfarce']]],
  ['Paixão de Marah',[[CARS,2,'']]],
  ['Toque de Megalokk',[['inti',5,''],[CARS,-5,'']]],
  ['Acalmar Animal',[['ades dipl',10,'contra o animal']]],
  ['Caminhos da Natureza (truque)',[['sobr',5,'para se orientar']]],
  ['Localização (truque)',[['sobr',5,'para se orientar']]],
  ['Futuro Melhor',[[SKS+' atq atr',2,'decidir depois de ver o dado']]]];
function daMagia(f,q){
  const out=[],marc=f.tabp||{},efs=typeof EFM!='undefined'?(f.efm||[]).filter(e=>EFM.tem(e.s)):[];
  const base=n=>n.split(/[:(]/)[0].trim();
  /* uma linha de magia, se a regra vale para esta rolagem */
  const linha=(nome,alvos,v,cond,arma,id,on)=>{
   const a=alvos.split(' ');
   if(arma&&q.w&&!(arma instanceof RegExp?arma.test(q.w.n):arma(q.w)))return;
   const bate=q.tipo=='atq'?a.filter(y=>y=='atq'||y=='ame'||y==q.w.sk):q.tipo=='dano'?a.filter(y=>y=='dano'):a.filter(y=>y==(q.sk||'atr'));
   if(!bate.length)return;
   const l={n:nome,ame:0,mult:0,passo:0,bonus:0,pm:0,cond,fonte:'Magia',mag:true,id,on};
   if(bate.includes('ame'))l.ame=v;
   if(bate.some(y=>y!='ame'))l.bonus=typeof v=='string'?'+'+v:v;
   out.push(l);return l};
  /* efeitos recebidos: já vêm com o valor dos aprimoramentos, marcados se não forem situacionais */
  efs.forEach(e=>EFM.regras(e).forEach((g,k)=>{if(g.fx)return;   /* atributo e Defesa já entram na ficha */
   const m=g.m&&regraMag(g.m,g.i),id=q.chave+'|e|'+e.id+'|'+k;
   const l=linha(e.s,m?m.alvos:g.alvos,g.v,m?m.cond:g.cond,m&&m.arma,id,marc[id]!==undefined?marc[id]:!g.s);
   if(l){l.efm=e.id;l.fonte='Efeito'+(e.de?' de '+e.de:'')}}));
  /* magias do repertório (sem efeito recebido da mesma magia) */
  const rep=(f.mag||[]).filter(m=>m.on!==false);
  MAG.forEach(([nome,regras,max])=>{
   const b=base(nome),minhas=rep.filter(m=>m.n==b);
   if(!minhas.length||efs.some(e=>e.s==b))return;
   if(minhas.some(m=>m.au&&m.au.length))return;   /* a automação da ficha já soma */
   regras.forEach(([alvos,v,cond,arma],i)=>{
    const id=q.chave+'|g|'+nome+'|'+i,l=linha(nome,alvos,v,cond,arma,id,marc[id]===true);
    if(l&&max&&l.bonus){const s=((f.tabn||{})[nome]||{}).v,ab=Math.abs(v);l.vals={min:ab,max,sinal:v<0?-1:1,sel:Math.min(max,Math.max(ab,s||ab))};l.bonus=l.vals.sinal*l.vals.sel}})});
  return out;
 }
 const regraMag=(n,i)=>{const m=MAG.find(y=>y[0]==n),g=m&&m[1][i];return g?{alvos:g[0],cond:g[2],arma:g[3]}:null};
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
    if(x&&x.esc){
     if(q.tipo!='atq'&&q.tipo!='teste')continue;
     if(x.vant&&q.tipo=='atq')continue;
     const sk=q.tipo=='atq'?q.w.sk:q.sk,p=(f.tabesc||{})[n]||[],falta=p.filter(y=>y).length<x.esc.n;
     if(falta){if(q.tipo=='teste'&&x.esc.opts.includes(q.sk))out.push({n,ame:0,mult:0,passo:0,bonus:0,pm:0,on:false,cond:'',fonte:o.s||o.origem||'Ficha',id:'esc|'+n,escolher:x.esc,picks:p});continue}
     if(!p.includes(sk))continue;
     const val=typeof v=='function'?v(q.w,D||(D=derive(f)),f,q):v;if(!val&&!x.vant)continue;
     const id=q.chave+'|'+n+'|'+i,m=(f.tabp||{})[id];
     out.push({n,ame:0,mult:0,passo:0,bonus:val,vant:x.vant,pm:x.pm||0,on:x.pm?false:m!==undefined?m:!cond,cond,fonte:o.s||o.origem||'Ficha',id,troca:true});continue}
    const alvo=q.tipo=='atq'?a.filter(y=>y=='atq'||y=='ame'||y==q.w.sk):q.tipo=='dano'?a.filter(y=>y=='dano'||y=='mult'||y=='passo'):a.filter(y=>y==(q.sk||'atr')||(y=='ofic'&&/of[ií]cio/i.test(q.nome||'')));
    if(!alvo.length)continue;
    if(x&&x.quando&&!x.quando(f,D||(D=derive(f)),q))continue;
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
    const val=typeof v=='function'?v(q.w,D||(D=derive(f)),f,q):v;
    const soma=alvo.some(y=>y!='ame'&&y!='mult'&&y!='passo'),bonus=soma?(typeof val=='string'&&val?'+'+val:val):0;
    const ame=alvo.includes('ame')?val:0,mult=alvo.includes('mult')?val:0,passo=alvo.includes('passo')?val:0;
    const vant=x&&q.tipo!='dano'?x.vant||0:0,rr=x&&q.tipo=='dano'?x.rr||0:0,rr20=x&&q.tipo!='dano'?x.rr20||0:0;
    if(!bonus&&!ame&&!mult&&!passo&&!vant&&!rr&&!rr20)continue;
    const cena=!!(x&&x.cena),pm=x?x.pm:0;
    const id=cena?'cena|'+n:q.chave+'|'+n+'|'+i,m=marc[id];
    out.push({...base,id,bonus,ame,mult,passo,vant,rr,rr20,cena,pm:cena&&m?0:pm,cond:[cond,cena?(m?'ativo':'dura a cena'):''].filter(Boolean).join(' · '),
     on:cena?!!m:pm?false:m!==undefined?m:!cond});
   }
  }
  return out;
 }
 /* VTT: ataque e dano saem na mesma janela. Junta as duas listas (o mesmo poder vira uma linha só, com o PM cobrado uma vez) */
 function juntas(f,q){
  const A=[...linhas(f,{tipo:'atq',w:q.w,chave:q.chave}),...daArma(f,{tipo:'atq',w:q.w,chave:q.chave,vtt:true})],Dn=[...linhas({...f,tabpend:{}},{tipo:'dano',w:q.w,chave:q.chaveD}),...daArma(f,{tipo:'dano',w:q.w,chave:q.chaveD})];
  const out=A.map(l=>({...l,atq:true,ids:[l.id]})),livre=out.slice();
  for(const d of Dn){
   const j=livre.findIndex(l=>l.n==d.n&&!!l.pm==!!d.pm&&(d.fonte!='Item'||l.cond==d.cond));
   if(j<0){out.push({...d,soDano:true,ids:[d.id]});continue}
   const l=livre.splice(j,1)[0];l.ids.push(d.id);l.mult+=d.mult;l.passo+=d.passo;l.ame=Math.max(l.ame,d.ame);
   l.cond=[...new Set([l.cond,d.cond].filter(Boolean))].join(' · ');
   if(!l.levaTipo){if(d.ops){l.opsD=d.ops}else l.dbonus=d.bonus}
   l.pm=Math.max(l.pm,d.pm);l.on=l.on&&d.on;l.rr=l.rr||d.rr;
  }
  return out;
 }
 /* linhas criadas à mão (f.tabm): valem para uma rolagem específica (chave) ou para todo ataque / dano / teste */
 function manuais(f,q){
  return ((f&&q&&f.tabm)||[]).filter(x=>x.esc==q.chave||x.esc==q.tipo).map(x=>{const id=q.chave+'|m|'+x.id,m=(f.tabp||{})[id];
   return {id,mid:x.id,n:x.n,bonus:rmNorm(x.b).v||'',ame:0,mult:0,pm:x.pm,cond:'',on:x.pm?false:m!==undefined?m:true,fonte:'Manual'}})}   /* com custo em PM nunca vem marcada */
 const sinal=x=>typeof x=='string'?x.replace(/-/g,'−'):x?(x>0?'+':'−')+Math.abs(x):'';
 const efeito=l=>{if(l.escolher)return '';
  if(l.ops)return l.ops[l.sel].rot+', '+l.ops[l.sel].pm+' PM';
  let b=sinal(l.bonus);
  if(l.atq){const d=l.levaTipo?l.leva:l.dbonus;b=[b&&b+' no ataque',d?sinal(d)+' no dano':''].filter(Boolean).join(', ')}
  else if(l.soDano&&b)b+=' no dano';
  return [b,l.vant?(l.vant>0?'rola 2, usa o melhor':'rola 2, usa o pior'):'',l.rr?'rerrola dano até '+l.rr:'',l.rr20?'rerrola 1 no d20':'',l.ame?'ameaça +'+l.ame:'',l.mult?'mult. +'+l.mult:'',l.passo?'dano +'+l.passo+' passo':'',l.pm?l.pm+' PM':''].filter(Boolean).join(', ')};
 const nomeSk=k=>(typeof PER!='undefined'&&(PER.find(x=>x[0]==k)||[])[1])||k;
 const escolha=l=>Array.from({length:l.escolher.n},(_,j)=>`<select data-tabesc="${esc(l.n)}" data-j="${j}" aria-label="Perícia ${j+1} de ${esc(l.n)}"><option value="">escolha a perícia…</option>${l.escolher.opts.map(k=>`<option value="${k}" ${l.picks[j]==k?'selected':''} ${l.picks.includes(k)&&l.picks[j]!=k?'disabled':''}>${esc(nomeSk(k))}</option>`).join('')}</select>`).join(' ');
 const celula=(l,i)=>l.escolher?escolha(l):l.vals?vals(l,i):l.ops?`<select data-tabo="${i}" data-rml aria-label="Quanto gastar em ${esc(l.n)}">${l.ops.map((o,j)=>`<option value="${j}" ${j==l.sel?'selected':''}>${o.pm} PM: ${esc(o.rot)}</option>`).join('')}</select>`
  :l.cont?`<span style="white-space:nowrap"><button data-tabm="${i}" data-d="-1" aria-label="Diminuir">−</button><input data-rml data-tabc="${i}" type="number" min="0" value="${l.n2}" style="width:3.5em" aria-label="Vezes de ${esc(l.n)}"><button data-tabm="${i}" data-d="1" aria-label="Aumentar">+</button></span> = ${efeito(l)||'+0'}`:efeito(l);
 /* a tabela separa as linhas em grupos; o índice i (data-tabp) continua sendo a posição em L */
 const GRUPOS=['✅ Sempre valem','🎯 Dependem da situação','💧 Gastam PM, PV ou carga'];
 const vals=(l,i)=>`<select data-rml data-tabv="${i}" aria-label="Bônus de ${esc(l.n)}">${Array.from({length:l.vals.max-l.vals.min+1},(_,j)=>l.vals.min+j).map(v=>`<option value="${v}" ${v==l.vals.sel?'selected':''}>${l.vals.sinal<0?'−':'+'}${v}</option>`).join('')}</select>`;
 const grupo=l=>l.mag?3:l.escolher?1:l.ops||l.pm||l.custo||l.cena?2:l.cond||l.cont?1:0;
 const linha=(l,i)=>`<tr><td><input type="checkbox" data-rml data-tabp="${i}" ${l.on?'checked':''} ${l.escolher?'disabled':''} aria-label="Aplicar ${esc(l.n)}"></td><td><b>${esc(l.n)}</b>: ${celula(l,i)}${l.cond?` <small>(${esc(l.cond)})</small>`:''}${l.troca?` <button data-tabred="${esc(l.n)}" title="Trocar a perícia" aria-label="Trocar a perícia de ${esc(l.n)}">✎</button>`:''}</td><td><small>${esc(l.fonte)}</small>${l.efm?` <button data-efmx="${esc(l.efm)}" aria-label="Encerrar ${esc(l.n)}" title="Encerrar o efeito">✕</button>`:''}${l.mid?` <button data-tabx="${esc(l.mid)}" aria-label="Excluir ${esc(l.n)}">✕</button>`:''}</td></tr>`;
 const tabela=(L,g)=>{const r=L.map((l,i)=>grupo(l)==g?linha(l,i):'').join('');return r};
 const html=L=>{if(!L.length)return '';
  const t=GRUPOS.map((nome,g)=>{const r=tabela(L,g);return r?`<tr class="rmgr"><th colspan="3">${nome}</th></tr>${r}`:''}).join(''),m=tabela(L,3);
  return (t?`<table class="rmtab">${t}</table>`:'')+(m?`<details class="rmmac rmmag" ${L.some(l=>l.mag&&l.on)?'open':''}><summary>✨ Magias e efeitos</summary><table class="rmtab">${m}</table></details>`:'')};
 const form=q=>`<details class="rmmac"><summary>➕ Adicionar linha à tabela</summary><label class="fld">Nome<input id="tm-n" type="text" maxlength="60"></label><label class="fld">Bônus (ex.: +2, +1d6, @car, @meio; vazio = só gasta PM)<input id="tm-b" type="text"></label><label class="fld">Custo em PM<input id="tm-pm" type="number" min="0" value="0"></label><label class="fld">Aparece em<select id="tm-e"><option value="${esc(q.chave)}">Só nesta rolagem</option><option value="${q.tipo}">${{atq:'Todos os ataques',dano:'Todo dano',teste:'Todos os testes'}[q.tipo]}</option></select></label><button data-taba>Salvar linha</button></details>`;
 return {regraMag,linhas:(f,q)=>q&&q.tipo=='atqdano'?[...juntas(f,q),...manuais(f,{tipo:'atq',chave:q.chave}).map(l=>({...l,atq:true,ids:[l.id]})),...manuais(f,{tipo:'dano',chave:q.chaveD}).map(l=>({...l,soDano:true,ids:[l.id]}))]:[...linhas(f,q),...(f&&q?daArma(f,q):[]),...manuais(f,q)],conta,html,form,efeito,nomes:Object.keys(T)};
})();
