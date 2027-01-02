/* Poderes gerais (combate, destino, magia, Tormenta): botões com PM, valores calculados e linhas de dano. */
const PGER=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
let TOR;/* refeito quando um pacote (Mitos) entra ou sai do catálogo */
const torm=f=>{if(!TOR||TOR.n!=CATALOGO.pod.length){TOR=new Set(CATALOGO.pod.filter(p=>p.t=='geral'&&/tormenta/i.test(p.s)).map(p=>p.n));TOR.n=CATALOGO.pod.length}return (f.pod||[]).filter(p=>p.on!==false&&TOR.has(p.n)).length};
const outros=f=>Math.max(0,torm(f)-1),pares=f=>Math.floor(outros(f)/2);
const paga=(f,n,pm)=>mcCusto(f,{n,cpm:pm})!==false;
/* [poder, PM, texto do efeito, dado opcional] */
const USOS=[
 ['Arremesso Devastador',1,()=>'se acertar: manobra derrubar ou empurrar com o resultado do ataque'],
 ['Ataque com o cabo',1,()=>'ataque extra com o cabo: 1d6 impacto, x2 (1/rodada)','1d6'],
 ['Ataque em Arco',2,()=>'um ataque contra até 3 criaturas adjacentes (bando: +50% de dano)'],
 ['Contra-Ataque',2,()=>'ataque corpo a corpo contra quem errou você (1/rodada)'],
 ['Estocada Pungente',2,()=>'perfuração: se acertar, alvo sofre –5 em rolagens de dano por 1 rodada'],
 ['Pancada Estonteante',2,()=>'impacto: se acertar, alvo desprevenido por 1 rodada'],
 ['Estilo Esotérico',2,()=>'lance uma magia como ação livre (1/rodada; pague também a magia)'],
 ['Ventriloquismo',1,()=>'voz vem de outro lugar por 1 rodada'],
 ['Desprezar a Realidade',2,f=>`ignora terreno difícil; ${Math.min(50,20+5*pares(f))}% de falha em efeitos contra você`],
 ['Asas Insetoides',1,f=>`voo ${String(9+1.5*outros(f)).replace('.',',')} m até o fim do turno`],
 ['Dentes Afiados',1,()=>'ataque extra com a mordida (1/rodada, ao agredir com outra arma)'],
 ['Membros Extras',2,()=>'ataque extra com cada pata (1/rodada, ao agredir com outra arma)'],
 ['Sentinela Implacável',2,()=>'arma de disparo carregada: ataque contra inimigo que se mover no alcance (1/rodada)'],
 ['Secreção Cicatrizante',2,()=>'ação padrão: cura 2d6+2 (confira o aumento no livro); alvo enjoado 1 rodada, Fort CD Con evita','2d6+2'],
 ['Tempo Místico',2,()=>'magia 1 passo mais rápida; PV rolados são descontados (1/rodada)','1d6'],
 ['Tempo Místico',2,()=>'magia 2 passos mais rápida; PV rolados são descontados (1/rodada)','1d8'],
 ['Tempo Místico',2,()=>'magia 3 passos mais rápida; PV rolados são descontados (1/rodada)','1d12'],
 ['Presença Aterradora',1,f=>'ação padrão: Intimidação para assustar as criaturas escolhidas em alcance curto','@inti'],
 ['Arremesso Múltiplo',1,()=>'ataque adicional no mesmo alvo com outra arma de arremesso (1/rodada)'],
 ['Ataque Pesado',1,()=>'arma de duas mãos: se acertar, manobra derrubar ou empurrar'],
 ['Foco em Perícia',1,()=>'perícia escolhida: role dois dados e use o melhor'],
 ['Sortudo',3,()=>'role o teste novamente'],
 ['Cuspir Enxame',2,()=>'ação completa: cria o enxame em alcance curto'],
 ['Impostor',2,()=>'use Enganação no lugar de outra perícia (1/cena)']];
/* valores que dependem da ficha, só exibidos */
const AVISOS={
 'Sangue Ácido':f=>`atacante corpo a corpo que te ferir sofre ${torm(f)} de ácido`,
 'Pele Corrompida':f=>`RD ácido, eletricidade, fogo, frio, luz e trevas ${2+2*pares(f)}`,
 'Costas Largas':()=>'+5 espaços de carga e +1 item vestido',
 'Anatomia Insana':f=>`${Math.min(100,25+25*pares(f))}% de ignorar o dano extra de crítico ou furtivo`,
 'Larva Explosiva':f=>`explosão da vítima da mordida: ${4+2*pares(f)}d4 de ácido nos adjacentes`,
 'Membros Estendidos':f=>`+${String(1.5+1.5*Math.floor(outros(f)/4)).replace('.',',')} m de alcance natural`,
 'Bolsões Insanos':f=>`+${2+outros(f)} espaços de carga; +5 em Ladinagem para ocultar neles`,
 'Repulsivo':f=>`1º ataque de cada inimigo contra você na cena sofre –${torm(f)}`,
 'Simetria Radial':()=>'não pode ser flanqueado nem ficar caído; +5 para evitar agarrão',
 'Encastelado':f=>typeof paPes=='function'&&paPes(f)?`RD ${2+encour(f)}`:'RD só com armadura pesada (somada sozinha)',
 'Catafractário':()=>'vale montado e com armadura pesada (veja a descrição)',
 'Reflexos de Combate':()=>'ação de movimento extra no 1º turno de cada combate',
 'Arma Secundária Grande':()=>'duas armas de uma mão com Estilo de Duas Armas',
 'Chuva de Golpes':()=>'um ataque desarmado adicional com Estilo de Duas Armas',
 'Venefício':()=>'sem risco de se envenenar; CD dos seus venenos +2',
 'Grandão':()=>'conta como um tamanho maior; +5 espaços de carga',
 'Alma Livre':()=>'escolha um poder de outra classe e adicione à ficha',
 'Foco em Habilidade':()=>'CD da habilidade escolhida +2 (não vale para magias)',
 'Liderança Inspiradora':()=>'posicionar capangas é ação padrão (veja a descrição)',
 'Sedução Lasciva':()=>'Enganação oposta por Vontade: alvo enfeitiçado por 1 dia',
 'Preparar Poção':()=>'Ofício (alquimista): poções de 1º e 2º círculos',
 'Encantar Itens Menores':()=>'itens mágicos menores com Misticismo ou Religião',
 'Encantar Itens Médios':()=>'também encanta itens médios',
 'Encantar Itens Maiores':()=>'também encanta itens maiores',
 'Explosão Fulgente':()=>'aprimoramento de fogo: quem falhar fica cego 1 rodada (veja limites)',
 'Gênese Elemental':()=>'aprimoramento: 1d4 (+1 por círculo) capangas elementais',
 'Magia Suspensa':()=>'aumente a execução para aumentar a CD',
 'Miasma Tóxico':()=>'aprimoramento de ácido: quem falhar fica enjoado 1 rodada',
 'Prisão Gélida':()=>'aprimoramento de frio: quem falhar fica enredado 1 rodada',
 'Estilo Desarmado':()=>'ataque desarmado 1d6 (já aplicado no ataque)',
 'Aparência Inofensiva':f=>{const D=derive(f);return `1º inimigo que atacar na cena: Vontade CD ${10+D.meio+D.atr.car} ou perde a ação`},
 'Fanático':()=>'armadura pesada não reduz seu deslocamento (ajuste na ficha)',
 'Ginete':()=>'não cai da montaria por dano; sem penalidade montado',
 'Proficiência':()=>'marque a proficiência escolhida na ficha',
 'Celebrar Ritual':()=>'rituais: dobra o limite de PM, execução de 1 hora ou o dobro',
 'Escrever Pergaminho':()=>'Ofício (escriba): pergaminhos das magias que conhece'};
const encour=f=>(f.pod||[]).filter(p=>p.on!==false&&CATALOGO.pod.some(c=>c.n==p.n&&/Pré-requisitos?:[^.]*Encouraçado/.test(c.d))).length;
/* armas naturais e PM temporário */
const PATA=['Pata insetoide 1','Pata insetoide 2'];
const ARMAS={'Dentes Afiados':['Mordida'],'Membros Extras':PATA};
function armas(f,n){for(const a of ARMAS[n])if(!(f.natural||[]).some(x=>x.n==a))
 f.natural=[...(f.natural||[]),{id:'nat'+a.replace(/\s/g,''),n:a,dano:'1d4',tdano:'corte',critA:20,critM:2,atq:'luta',alc:'—',nat:true}]}
function fome(f){f.tabp=f.tabp||{};const k='cena|pgFome';if((f.tabp[k]||0)>=torm(f))return false;f.tabp[k]=(f.tabp[k]||0)+1;f.pm.t=(+f.pm.t||0)+1;return true}
if(typeof PA!='undefined')PA['Estilo de Arma e Escudo']=f=>({def:f.tabp&&f.tabp.pgEsc?2:0});
if(typeof PA!='undefined')Object.assign(PA,{
 'Encastelado':f=>({rd:typeof paPes=='function'&&paPes(f)?2+encour(f):0}),
 'Costas Largas':()=>({carga:5}),
 'Grandão':()=>({carga:5}),
 'Bolsões Insanos':f=>({carga:2+outros(f)}),
 'Pele Corrompida':f=>{const v=2+2*pares(f);return {'rd:acido':v,'rd:eletr':v,'rd:fogo':v,'rd:frio':v,'rd:luz':v,'rd:trevas':v}}});
if(typeof PA_ROT=='object')Object.assign(PA_ROT,{'rd:acido':'RD ácido','rd:eletr':'RD eletricidade','rd:luz':'RD luz'});
const CB='Sopro do Mar|1|ação padrão: sopro de vento marinho em cone de 6m\nSorte dos Loucos|1|role o teste novamente\nApostar com o Trapaceiro|1|teste de perícia: aposte com Hyninn (veja a descrição)\nA Ferramenta Certa|1|ferramenta ou equipamento de aventura de até T$ 400\nZumbificar|3|ação completa: reanima cadáver Pequeno ou Médio adjacente\nCorromper Equipamento|2|cobre arma, escudo ou esotérico empunhado com carapaça\nDom dos Segredos|2|ação padrão: suplique um segredo místico (veja o teste)\nEspírito do Conhecimento|2|ação padrão: invoca a manifestação do saber\nEstouro da Trobada|2|ação completa: convoca a manada\nMar Revolto|1|aura sustentada de 6m\nO Sol que nos Aquece|2|ação padrão: aura de luz solar de 6m',CA='Almejar o Impossível|perícia: 19 ou mais no dado é sempre sucesso\nTeurgista Místico|uma magia por círculo pode ser da outra tradição\nAnfíbio|respira na água; natação igual ao deslocamento\nAura Restauradora|curas em 9m: +1 PV por dado\nEscudo Mágico|ao lançar magia: Defesa + círculo até seu próximo turno\nDescanso Natural|dormir ao relento é descanso confortável\nVisão nas Trevas|enxerga no escuro, inclusive escuridão mágica\nVoz dos Monstros|fala os idiomas dos monstros inteligentes\nDom da Ressurreição|ação completa: gaste todos os PM (veja a descrição)\nTropas Goblinóides|invoque pela janela 🐾 (2 PM, 1d4+1 capangas)\nÊxtase da Loucura|inimigos falhando em Vontade: veja o ganho na descrição\nDom da Imortalidade|volta à vida 3d6 dias após morrer\nVoz da Civilização|sempre sob efeito de Compreensão\nAlimentar-se do Pavor|morte de criatura amedrontada perto: ganho de PV (veja)\nAlma de Mudança|troque poderes no início de cada aventura\nAndarilho Carregado|mochila não conta como item vestido (veja o restante)\nArmadilha Divina|escolha uma armadilha de caçador e adicione à ficha\nBaforada Dracônica|elemento fixo escolhido na aquisição (veja a descrição)\nBelo Presente|1/cena: peça o conhecimento de uma magia vista\nCerimonialista Divino|1/dia, 1 hora: cerimônia para 1 + Car participantes\nDiscurso Conciliador|mudar atitude: role dois dados, use o melhor\nEspalhar a Corrupção|1 dia na comunidade: Religião CD 20\nExpurgar a Derrota|com 0 PM: gaste PV no lugar de mana (veja a taxa)\nGolpe Semântico|Conhecimento substitui Diplomacia e Intimidação\nJúbilo na Dor|ao causar ou sofrer dano: RD 1 cumulativa até Sab\nJurista Divino|Sabedoria para Nobreza; Nobreza no lugar de Diplomacia\nMagia Piedosa|sua magia de dano pode causar dano não letal\nMestre de Si|1º teste de Vontade contra inimigo na cena: sucesso automático\nO dobro ou nada|pague o dobro do PM da habilidade (veja o efeito)\nO Futuro que vier disso|some um dado de d4 a d20 ao teste (veja o custo)\nPoder do Vínculo|movimento: gaste PM até o seu maior círculo (veja)\nProeminência Solar|magias de fogo com resistência ganham aprimoramento (veja)\nRedirecionar Destino|role e guarde um d20 no início do dia\nSorvo de Mana|falhou contra magia inimiga: recupera PM (veja)\nTransbordar Cura|cura excedente vira PV temporários\nMagia Venenosa|aprimoramento disponível na janela de magia';
for(const l of CB.split('\n')){const [n,pm,t]=l.split('|');USOS.push([n,+pm,()=>t])}
for(const l of CA.split('\n')){const [n,t]=l.split('|');AVISOS[n]=()=>t}
const MAGIAS=Object.fromEntries('Farsa do Fingidor:Criar Ilusão|Transmissão da Loucura:Sussurros Insanos|Manto da Penumbra:Escuridão|Palavras de Bondade:Enfeitiçar|Voz da Natureza:Acalmar Animal|Mestre dos Mares:Acalmar Animal|Chamado Monstruoso:Conjurar Monstro|Dedo Verde:Controlar Plantas|Palavra de Poder:Comando|Trilha Desimpedida:Caminhos da Natureza'.split('|').map(x=>x.split(':')));
function aprende(f,n){const s=CATALOGO.mag.find(m=>m.n.toLowerCase()==MAGIAS[n].toLowerCase());if(!s||f.mag.some(m=>m.n==s.n))return false;
 f.mag.push({...structuredClone(s),id:uid(),pex:n});return true}
function html(f){
 let m='';for(const n in MAGIAS)if(tem(f,n))m+=`<p class="dica"><button type="button" class="btn" data-pgmag="${n}">${n}: aprender ${MAGIAS[n]}</button></p>`;
 let h='';
 USOS.forEach(([n,pm,txt],i)=>{if(tem(f,n))h+=`<p class="dica"><button type="button" class="btn" data-pger="${i}">${esc(n)} (${pm} PM)</button> ${esc(txt(f))}</p>`});
 if(tem(f,'Estilo de Arma e Escudo'))h+=`<p class="dica"><button type="button" class="btn" data-pgesc="1">Escudo: ${f.tabp&&f.tabp.pgEsc?'equipado (+2 Defesa)':'não equipado'}</button></p>`;
 for(const n in ARMAS)if(tem(f,n))h+=`<p class="dica"><button type="button" class="btn" data-pgarma="${n}">Criar arma natural: ${n}</button></p>`;
 if(tem(f,'Fome de Mana'))h+=`<p class="dica"><button type="button" class="btn" data-pgfome="1">Fome de Mana: +1 PM temporário</button> ${(f.tabp||{})['cena|pgFome']||0}/${torm(f)} nesta cena</p>`;
 const L=Object.keys(AVISOS).filter(n=>tem(f,n));
 if(L.length)h+=`<p class="dica">${L.map(n=>`<b>${esc(n)}</b>: ${esc(AVISOS[n](f))}`).join('<br>')}</p>`;
 return h+m}
function usar(f,i){const [n,pm,txt,dado]=USOS[i];if(!paga(f,n,pm))return false;
 const r=dado?rolar(dado=='@inti'?'1d20+'+derive(f).sk.inti.tot:dado,1):null;
 if(n=='Tempo Místico')f.pv.v=(+f.pv.v||0)-r.tot;logRoll(n,txt(f),r?r.det:'',r?r.tot:'usado');return true}
if(typeof desarmado=='function'){const d0=desarmado;desarmado=function(f){const w=d0(f);if(tem(f,'Estilo Desarmado')&&w.dano=='1d3')w.dano='1d6';return w}}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}
if(typeof document!='undefined')document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-pger],#v-fichas [data-pgesc],#v-fichas [data-pgarma],#v-fichas [data-pgfome],#v-fichas [data-pgmag]'),f=x&&cur();if(!f)return;
 if(x.dataset.pgesc){f.tabp=f.tabp||{};f.tabp.pgEsc=!f.tabp.pgEsc}else if(x.dataset.pgarma)armas(f,x.dataset.pgarma);else if(x.dataset.pgfome){if(!fome(f))return}else if(x.dataset.pgmag){if(!aprende(f,x.dataset.pgmag))return}else if(!usar(f,+x.dataset.pger))return;
 save();renderFichas()});
return {aprende,MAGIAS,torm,usar,html,armas,fome,USOS,AVISOS};
})();
