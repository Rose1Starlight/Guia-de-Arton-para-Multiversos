/* =====================================================================
   ATUALIZAÇÃO DO BESTIÁRIO DE ARTON (Jambô, 2026) — “Baú Secreto dos Monstros”, parte do próprio Bestiário
   • 2 novas raças jogáveis: Drigg e Khelk'kar (com as habilidades de raça)
   • 8 novos poderes de raça + Tabela 1 (quais poderes de raça cada raça do Bestiário pode escolher)
   • 2 novos chassis de golem (Palha e Topiaria)
   • Artesanato de Ossos Drigg: Bomba Óssea, Osso Entalhado (material especial) e venenos aplicados
   • Errata do Bestiário de Arton: já aplicada em js/data/bestiario.js (veja LEIAME.md)
   Carregado depois de ameacas.js e bestiario.js.
   ===================================================================== */
(function(){
if(typeof CATALOGO==='undefined')return;
const C=CATALOGO,LIV='Bestiário de Arton (atualização)',pg=n=>LIV+' p. '+n;
const A=(f,d,c,i,s,ca)=>({for:f,des:d,con:c,int:i,sab:s,car:ca});

/* ---------------- RAÇAS ---------------- */
const RACAS=[
{n:'Drigg',a:A(-1,2,0,0,1,0),tam:'peq',d:'Arsenal Primitivo, Faro, Ribeirinho Diminuto (Pequeno, deslocamento 6m, natação). Longevidade normal. Devoção: Allihanna, Canastra, Hyninn, Megalokk, Nerelim, Oceano.',f:pg(2)},
{n:"Khelk'kar",a:A(2,0,1,0,0,-2),tam:'gra',d:'Fera das Sanguinárias (monstro), Ferrão, Pinças, Anatomia Incomum (Grande, deslocamento 12m, escalada). Longevidade x2. Devoção: Altair, Kallyadranoch, Lamashtu, Megalokk, O Deus do Medo.',f:pg(2)}
];
const nr=new Set(C.rac.map(r=>r.n));
RACAS.forEach(r=>{if(!nr.has(r.n))C.rac.push(r)});

/* ---------------- HABILIDADES DE RAÇA ---------------- */
const FARO='Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.';
const HAB=[
['Drigg','Arsenal Primitivo','A CD para resistir aos venenos usados por você aumenta em +2 e você trata as armas primitivas (sem custo em T$, como bordão) ou de osso entalhado como ágeis.','passive',0,2],
['Drigg','Faro',FARO,'passive',0,2],
['Drigg','Ribeirinho Diminuto','Seu tamanho é Pequeno e seu deslocamento é 6m. Você recebe deslocamento de natação igual ao seu deslocamento terrestre e não sofre redução em deslocamento por terreno difícil natural.','passive',0,2],
["Khelk'kar",'Fera das Sanguinárias','Você é uma criatura do tipo monstro e recebe imunidade a veneno e visão no escuro.','passive',0,2],
["Khelk'kar",'Ferrão','Você possui uma arma natural de ferrão (dano 1d6, crítico x2, perfuração, mais veneno). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com esse ferrão. O veneno do ferrão causa perda de 1d6 PV.','',1,2],
["Khelk'kar",'Pinças','Você possui duas pinças no lugar das mãos. Elas não permitem empunhar itens, mas você ainda pode manipulá-los de outras formas. Se a ação requerer um teste, porém, você sofre –2 nele. Além disso, se ambas as pinças estiverem livres, você pode usá-las como uma única arma natural (dano 1d10, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com as pinças.','',1,2],
["Khelk'kar",'Anatomia Incomum','Seu tamanho é Grande, seu deslocamento é 12m e você recebe deslocamento de escalada igual ao deslocamento terrestre. Entretanto, não pode vestir itens, a menos que sejam mágicos ou adaptados para você (o que demora um dia e custa 50% do preço do item, sem contar melhorias).','passive',0,2]
];
HAB.forEach(([s,n,d,e,c,p])=>{if(!C.pod.some(x=>x.t==='racial'&&x.s===s&&x.n===n))C.pod.push({n,t:'racial',s,e,c,d,f:pg(p)})});

/* ---------------- PODERES DE RAÇA (novos) ---------------- */
/* o:1 = opcional (não é adicionado automaticamente à ficha), como os demais poderes de raça de Heróis de Arton */
const PR=[
['Artesão de Ossos','Drigg','','Você sabe como empregar as técnicas de artesanato de ossos dos driggs em qualquer item que consiga fabricar (veja Osso Entalhado, Bomba Óssea e os venenos de Artesanato de Ossos Drigg, no Mercado).',0],
['Braços Mutantes',"Khelk'kar",'','Você desenvolveu dois braços extras com mãos funcionais. Elas podem empunhar itens normalmente, mas não fornecem ações ou ataques extras.',0],
['Cauda Preênsil','Nagah, Salamandra','','Sua cauda funciona como um braço adicional. Isso permite empunhar um objeto, mas não concede ações extras. Se usá-la para empunhar uma arma leve, quando faz um ataque com a cauda, você pode substituir esse ataque por um ataque com a arma empunhada.',0],
['Chifrada Revidante','Ceratops, Manotauro, Minotauro, Moreau (Búfalo)','','Uma vez por rodada, quando sofre dano de um ataque corpo a corpo enquanto está em fúria, você pode gastar 1 PM para fazer um ataque de chifres contra o atacante. Pré-requisitos: Fúria ou Fúria Divina, arma natural de chifres fornecida por uma habilidade de raça.',1],
['Galope Atropelador','Centauro, Manotauro','full','Você pode gastar 2 PM e uma ação completa para percorrer até o dobro do seu deslocamento; isso permite passar pelo espaço ocupado por inimigos menores que você, mas não permite passar duas vezes pelo mesmo espaço. Criaturas nos espaços percorridos sofrem dano igual ao dano de seu ataque com cascos e ficam caídas (Reflexos CD For reduz à metade e evita a condição). Pré-requisito: arma natural de cascos fornecida por uma habilidade de raça.',2],
['Magia Sedutora','Lâmia, Nagah','','Criaturas que possam se sentir fisicamente atraídas por você sofrem –2 em testes de resistência contra suas magias. Pré-requisito: Car 1.',0],
['Marca de Beluhga','Elfo-do-Gelo','','Você pode gastar 1 PM para criar uma camada de gelo sobre um de seus itens. Esta camada dura até o fim da cena e concede os benefícios da melhoria gelo eterno (Tormenta20, p. 166), cumulativo com outros materiais especiais.',1],
['Pressionar',"Khelk'kar",'','Se estiver agarrando uma criatura com suas pinças, no início de cada um de seus turnos você causa o dano das pinças automaticamente nessa criatura. Sempre que rolar o resultado máximo em um desses dados de dano, você rola um dado extra, repetindo o processo a cada resultado máximo, até um total de vezes igual ao valor máximo do dado.',0]
];
PR.forEach(([n,s,e,d,c])=>{if(!C.pod.some(x=>x.t==='racial'&&x.n===n))C.pod.push({n,t:'racial',s,e,c,d,f:pg(3),o:1})});

/* ---------------- TABELA 1: poderes de raça de Heróis de Arton que as raças do Bestiário podem escolher ---------------- */
const T1={
 'Drigg':['Entre as Pernas','Faro Aprimorado'],
 'Elfo-do-Gelo':['Arquearia Élfica','Familiar de <Elemento>'],
 "Khelk'kar":['Fúria aterrorizante'],
 'Lâmia':['Estirpe Arcana','Herança Erudita'],
 'Manotauro':['Cascos Poderosos','Marrada Poderosa'],
 'Salamandra':['Familiar de <Elemento>','Magia Ofídica'],
 'Vampiro':['Citadino']};
const nomeS=(raca,pn)=>pn==='Familiar de <Elemento>'?raca+' ('+(raca==='Salamandra'?'Fogo':'Água')+')':raca;
Object.entries(T1).forEach(([raca,ps])=>ps.forEach(pn=>{
 C.pod.filter(x=>x.t==='racial'&&x.n===pn&&/^Heróis/.test(x.f||'')).forEach(x=>{
  const add=nomeS(raca,pn);
  if(!String(x.s||'').split(',').map(t=>t.trim()).includes(add))x.s=(x.s?x.s+', ':'')+add})}));

/* ---------------- GOLEM: novos chassis (Ameaças de Arton) ---------------- */
const GOL=[
['Chassi de Palha','Força +1 e Destreza +1. Você recebe redução de dano 5/corte e fogo e +2 em Furtividade em florestas, e pode lançar Controlar Plantas (CD For); caso aprenda novamente essa magia, seu custo diminui em –1 PM. Entretanto, você não pode escolher um tamanho maior que Médio.','passive'],
['Chassi de Topiaria','Destreza +2, Sabedoria +1 e Inteligência –1. Você recebe Natureza Vegetal e +2 em testes para agarrar e desarmar. Além disso, pode gastar uma ação de movimento para se posicionar como uma planta. Enquanto você permanecer nessa posição e completamente imóvel, outras criaturas precisam passar em um teste de Percepção (oposto ao seu de Enganação ou Furtividade com um bônus de +10) para perceber que você é uma criatura. Por fim, você não pode escolher elemental (fogo) ou vapor como sua fonte de energia.','passive']];
/* chassis são escolha (um só por golem): entram no grupo “Chassi” do Golem, não como poder racial automático */
GOL.forEach(([n,d,e])=>{if(!C.pod.some(x=>x.s==='Golem'&&x.n===n))C.pod.push({n,t:'escolha',s:'Golem',g:'golem-chassi',e,c:0,d,f:pg(4),o:1})});
{const gc=((C.rac.find(r=>r.n==='Golem')||{}).ch||[]).find(x=>x.g==='golem-chassi');if(gc)GOL.forEach(([n])=>{if(!gc.op.includes(n))gc.op.push(n)})}
{const g=C.rac.find(r=>r.n==='Golem');if(g&&!/Palha/.test(g.d||''))g.d=(g.d?g.d+' ':'')+'Novos chassis (Baú Secreto dos Monstros p. 4): Palha e Topiaria.'}

/* ---------------- ITENS: Artesanato de Ossos Drigg ---------------- */
if(typeof BOOKS!=='undefined'&&typeof ITEMS!=='undefined'){
 BOOKS.B={nome:'Bestiário de Arton',off:0};
 const it=(n,p,c,t,s,txt)=>{if(!ITEMS.some(x=>x.n===n))ITEMS.push({n,p,c,b:'B',t,s:s||{},txt,d:t})};
 it('Bomba Óssea',50,'Alquímicos — preparados',2,{Espaços:'0.5',Tipo:'Veneno'},'Um frasco com uma mistura de veneno e farelo de osso. Para usá-lo, você gasta uma ação padrão e o arremessa em um ponto em alcance curto. Criaturas a até 3m desse ponto perdem 4d4 pontos de vida por veneno e ficam sangrando (Fortitude CD Des reduz à metade e evita a condição). Artesanato de Ossos Drigg: costuma ser fabricada por driggs com o poder Artesão de Ossos e raramente é vendida fora de suas aldeias.');
 it('Osso Entalhado — arma',300,'Materiais especiais (acréscimo)',2,{},'Ossos especialmente tratados pelos driggs. Arma: um veneno aplicado na arma não desaparece ao fim da cena (ele ainda acaba ao acertar um ataque). Também conta como arma de osso entalhado para o Arsenal Primitivo dos driggs.');
 it('Osso Entalhado — armadura e escudo',300,'Materiais especiais (acréscimo)',2,{},'Ossos especialmente tratados pelos driggs. Armadura e escudo: você pode aplicar uma dose de veneno de contato no item como se fosse uma arma. Quando uma criatura faz um ataque corpo a corpo contra você, você pode gastar esse veneno para aplicá-lo nesse atacante.');
 it('Osso Entalhado — esotérico',300,'Materiais especiais (acréscimo)',2,{},'Ossos especialmente tratados pelos driggs. Esotérico: você pode aplicar uma dose de veneno de contato no item como se fosse uma arma. Quando usa uma magia de necromancia em uma única criatura, você pode gastar esse veneno para aplicá-lo nesse alvo.');
}
})();
