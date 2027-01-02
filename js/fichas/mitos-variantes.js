/* Automação das classes variantes do Mitos de Arton, lotes 1 e 2:
   Defensor, Ferreiro, Glorioso, Vigilante, Vingador, Zelote, Dragoeiro (numéricas)
   Pirata, Tutor, Eminente, Tecelão e Polimorfo (rolagens e botões).
   Usa o motor de mitos-racas.js (passivos, botões e contadores) e a janela 💥 Usar (pdConf).
   O nível de cada uma é o da própria variante (paNivel); sem a classe na ficha, vale o nível total. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR;
const DF='Defensor',FE='Ferreiro',GL='Glorioso',VI='Vigilante',VG='Vingador',ZE='Zelote',DR='Dragoeiro',PI='Pirata',TU='Tutor',EM='Eminente',TE='Tecelão',PO='Polimorfo';
const nv=(f,c)=>paNivel(f,c),D_=f=>derive(f),at=(f,k)=>num(D_(f).atr[k]);
const tem=(f,s,n)=>!!achar(f,s,n);
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lig=(s,n,rot,ef,txt,o)=>uso(s,n,0,txt,{rot,ef,...o});
const lem=(s,n,txt)=>uso(s,n,0,txt,{rot:'lembrete'});
const cdA=(f,k)=>10+D_(f).meio+at(f,k)+(PEXT.cdExtra?PEXT.cdExtra(f,D_(f)):0);
const C=(f,k,ini)=>{f.mqC=f.mqC||{};return f.mqC[k]===undefined?ini:Math.max(0,num(f.mqC[k]))};
const setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};
const soma=(n,d)=>{let s=0;for(let i=0;i<n;i++)s+=dR(d);return s};
const escudo=f=>(f.inv||[]).some(i=>i.eq&&i.tipo=='escudo');
const lim=(v,m)=>Math.max(0,Math.min(v,m));
Object.assign(PA_ROT,{def:'Defesa',pm:'PM','resc:magia':'contra magia','resc:frio':'contra frio','sk:conh':'Conhecimento','sk:inve':'Investigação'});

/* =============================== DEFENSOR =============================== */
const nd=f=>nv(f,'defensor');
passivo(DF,'Forte',(f,atr)=>paPes(f)&&escudo(f)?{def:lim(atr.con,nd(f))}:{});
uso(DF,'Zelar',2,'1/rodada: você vira o alvo do ataque feito contra um aliado em alcance natural (alcance curto com equipamento Zeloso)');
lem(DF,'Barreira',f=>`fortificação ${nd(f)>=14?50:25}% (ignora o crítico em ${nd(f)>=14?50:25}% das vezes)${paPes(f)&&escudo(f)?'':' — só vale com armadura pesada e escudo equipados'}`);
lem(DF,'Ariete','os escudos empunhados acumulam os efeitos; um deles vale como arma (menos para o Código do Custódio, melhorias e encantos)');
lem(DF,'Muralha','você é cobertura leve para quem está atrás; total para criaturas duas categorias menores');
lem(DF,'Código do Custódio','sempre com escudo, sem atacar com armas empunhadas e termine o turno com um aliado ao alcance; violar zera os PM até o próximo dia');

/* =============================== FERREIRO =============================== */
const nf=f=>nv(f,'ferreiro');
uso(FE,'Barriga de Chumbo',2,f=>`some Força (+${at(f,'for')}) neste teste de perícia baseada em Inteligência`);
uso(FE,'Martelo e Bigorna',2,f=>`Barriga de Chumbo no ataque e no dano com arma fabricada por você: +${at(f,'for')}`,{rot:'arma sua: For (2 PM)',ef:f=>[['atk',at(f,'for')],['dano',at(f,'for')]]});
uso(FE,'Fortaleza Metalúrgica',2,f=>`Barriga de Chumbo na resistência, com armadura ou escudo fabricado por você: +${at(f,'for')}`,{rot:'resistência: For (2 PM)',ef:f=>[['res',at(f,'for')]]});
lig(FE,'Temperar','arma sua',()=>[['passo',1]],'arma fabricada por você: dano um passo maior');
lig(FE,'Temperar','armadura sua',()=>[['def',1]],'armadura fabricada por você: +1 na Defesa');
lig(FE,'Temperar','escudo seu',()=>[['def',1]],'escudo fabricado por você: +1 na Defesa');
lem(FE,'Forja Pessoal','item inicial superior de até T$ 2.000 e instrumentos de armeiro aprimorado');
lem(FE,'Forja Superior',f=>`fabrica superiores com ${nf(f)>=11?4:nf(f)>=8?3:nf(f)>=5?2:1} melhoria(s); item próprio de até T$ 3.500 (nos níveis 5, 8 e 11 troque por um com mais melhorias)`);
lem(FE,'Forja Mágica',f=>`fabrica itens mágicos ${nf(f)>=17?'maiores':nf(f)>=13?'médios':'menores'}; item próprio com ${nf(f)>=17?3:nf(f)>=13?2:1} encanto(s)`);
lem(FE,'Forjar Consciência','20º nível: artefato com 5 melhorias e 4 encantos, inteligente (Int igual à sua; Sab e Car iguais à sua Força, máx. 16)');

/* =============================== GLORIOSO =============================== */
const ng=f=>nv(f,'glorioso'),virt=f=>(f.pod||[]).filter(p=>p.on!==false&&/^Virtude Paladinesca/i.test(p.n||'')).length;
passivo(GL,'Abençoado',(f,atr)=>({pm:atr.car}));
uso(GL,'Zelo da Fertilizadora',3,f=>{const D=D_(f),t=dR(20)+num(D.sk.cura.tot)+at(f,'car');
 if(t<20)return `Cura ${t} (CD 20): falhou`;const c=(t-20)+soma(1+virt(f),6);return `Cura ${t} (CD 20): aliados em 6m recuperam ${c} PV (excedente + ${1+virt(f)}d6)`},{rot:'curar aliados (3 PM)'});
uso(GL,'Proteção da Jardineira',3,f=>`vincula ${1+virt(f)} aliado(s) em alcance curto; você e eles ganham ${at(f,'car')+at(f,'sab')} PV temporários`,
 {rot:'vincular (3 PM)',ganho:f=>{f.pv.t=Math.max(num(f.pv.t),at(f,'car')+at(f,'sab'));return ` · ${at(f,'car')+at(f,'sab')} PV temporários`}});
uso(GL,'Proteção da Jardineira',2,'1/rodada: transfere para você o dano de um ataque sofrido por um vinculado',{rot:'transferir dano (2 PM)'});
lem(GL,'Bênção de Vahittar',f=>`vinculados com PV temporários: +${1+virt(f)} na Defesa e nas resistências`);
lem(GL,'Bênção de Aënas','Zelo da Fertilizadora vira ação de movimento; pode remover cansaço, medo, mental ou sentidos em vez de curar');
lem(GL,'Bênção de Ýutnar','Foice sem limite por rodada (+1 PM por uso extra) e +1d8 contra dragões, devotos e espíritos divinos');
uso(GL,'Zênite Glorioso',15,'ação completa: asas (voo 24m), vincula todos os aliados e a Foice não custa PM até o fim da cena; depois, inconsciente por 1d4+3 dias');

/* =============================== VIGILANTE =============================== */
const nvg=f=>nv(f,'vigilante'),marca=f=>1+Math.floor(Math.max(0,nvg(f)-1)/4);
passivo(VI,'Abençoado',(f,atr)=>({pm:atr.car}));
uso(VI,'Marca do Julgamento',2,f=>`marcado até o fim da cena: corpo a corpo +${marca(f)}d${nvg(f)>=20?12:8} e rola dois dados no ataque (some no “Bônus no dano”); +1 PM por +1d8 extra`,{rot:'marcar (2 PM)',ef:()=>[['per',0]]});
uso(VI,'Decretar Sentença',1,'ao proferir um Julgamento Divino: o inimigo sofre −1 na Defesa e nas resistências, cumulativo até −5 por criatura (1 PM por aplicação, 1/rodada)',{rot:'−1 no alvo (1 PM)'});
lem(VI,'Julgamento Relâmpago','1/rodada: proferir um julgamento divino como ação livre; se o marcado cair, marque outro em alcance curto e transfira todo o bônus');
lem(VI,'Última Sentença',f=>`Marca do Julgamento em d12; +2 PM por alvo adicional (máx. ${at(f,'car')}); aliados rolam dois dados contra os marcados`);

/* =============================== VINGADOR =============================== */
const nvg2=f=>nv(f,'vingador');
passivo(VG,'Bênção Profana',(f,atr)=>({pm:atr.car}));
uso(VG,'Aura Profana',2,f=>`aura de 9m sustentada: você e os aliados nela somam Carisma (+${at(f,'car')}) no dano`,{rot:'aura (2 PM)',ef:f=>[['dano',at(f,'car')]]});
uso(VG,'Algoz Profano',10,'ação completa: armadura cadavérica até o fim da cena: teleporte curto 1/rodada, RD 10, Golpe Vingador com dano máximo e trevas ignora RD');
lem(VG,'Caminho da Dor','Golpe Profano +1 PM: alvo fatigado (Fort CD Car; já fatigado vira exausto; imune vira fraco e debilitado)');
lem(VG,'Caminho da Morte','reduziu solo ou especialista a 0 PV com Golpe Profano: +1 PM temporário por poder de Julgamento Divino');
lem(VG,'Código da Justiça','não pode prejudicar, matar ou roubar inocente; violar zera os PM até o próximo dia');

/* =============================== ZELOTE =============================== */
const nz=f=>nv(f,'zelote'),fan=f=>1+Math.floor(Math.max(0,nz(f)-1)/4);
const fe=f=>nz(f)>=2?1+Math.floor((nz(f)-2)/4):0;
passivo(ZE,'Magias',(f,atr)=>({pm:atr.sab}));
passivo(ZE,'Fé Guardiã',f=>paArm(f)?{def:fe(f)*(tem(f,ZE,'Campeão Divino')?2:1)}:{});
lig(ZE,'Fanatismo','arma favorita',f=>[['atk',fan(f)],['dano',fan(f)]],f=>`arma favorita da divindade: mágica, +${fan(f)} no ataque e no dano`);
uso(ZE,'Fé Guardiã',3,f=>`escudo ou símbolo sagrado brilha até o fim da cena: RD ${lim(at(f,'sab'),nz(f))} (Sabedoria limitada pelo nível)`,{rot:'infundir (3 PM)',ef:f=>[['rd',lim(at(f,'sab'),nz(f))]]});
lem(ZE,'Campeão Divino','dobra a Defesa de Fé Guardiã; a arma favorita da divindade causa dano dois passos maior');

/* =============================== DRAGOEIRO =============================== */
const ndr=f=>nv(f,'dragoeiro'),sopD=f=>2+Math.floor(Math.max(0,ndr(f)-5)/4);
const invest=(f,passo,face)=>{const alo=confirm('Arma alongada ou deslocamento de voo (+5 no teste)?')?5:0,t=dR(20)+num(D_(f).sk.atle.tot)+alo;
 return `Atletismo ${t}: +${Math.floor(t/passo)}d${face} de dano ao acertar a investida`};
uso(DR,'Investida Dracônica',2,f=>invest(f,10,8),{rot:'investir (2 PM)'});
uso(DR,'Investida Meteórica',4,f=>'cai como um cometa (some ao custo da Investida Dracônica): '+invest(f,5,10),{rot:'meteoro (+4 PM)'});
uso(DR,'Presa Perfurante',2,'arma alongada: ataca todas as criaturas em linha até o seu alcance natural com um único teste; alcance +3m até o próximo turno');
uso(DR,'Vento dos Reis',2,'ao usar Investida Dracônica (+2 PM): criaturas a 3m do alvo sofrem metade do dano total');
uso(DR,'Sopro',2,f=>`com Presa Perfurante: +${sopD(f)}d8 de ácido, eletricidade, fogo ou frio (role à parte)`,{rot:'sopro (+2 PM)'});
lem(DR,'Corcel','corcel de Kally: +5 em Adestramento e Cavalgar; parceiro veterano (mestre no 11º nível)');

/* =============================== PIRATA =============================== */
const npi=f=>nv(f,'pirata'),bar=f=>C(f,'barris',0),dBar=f=>2+Math.floor(Math.max(0,npi(f)-1)/4);
uso(PI,'"Barril!"',2,f=>`barris posicionados ${bar(f)}/${at(f,'car')}`,{rot:'posicionar barril (2 PM)',req:f=>bar(f)>=Math.max(1,at(f,'car'))&&'Limite de barris por cena',ganho:f=>{setc(f,'barris',bar(f)+1);return ''}});
uso(PI,'"Barril!"',0,f=>`explode: ${soma(dBar(f),6)} de impacto em 3m (Reflexos CD ${cdA(f,'car')} reduz à metade; outros barris na área explodem junto) · restam ${Math.max(0,bar(f)-1)}`,
 {rot:'explodir barril',req:f=>bar(f)<1&&'Nenhum barril posicionado',ganho:f=>{setc(f,'barris',bar(f)-1);return ''}});
uso(PI,'"Barril!"',0,'nova cena',{rot:'nova cena',ganho:f=>{setc(f,'barris',0);return ''}});
uso(PI,'Laranja de Sangue',3,'1/rodada, mesmo sem poder agir: consome uma laranja, remove uma condição (menos inconsciente e petrificado)',{rot:'comer laranja (3 PM)',ganho:f=>{const r=soma(3,6);f.pv.v=Math.min(D_(f).pvMax,num(f.pv.v)+r);return ` · +${r} PV (3d6)`}});
lig(PI,'Amigo dos Mares','em ambiente aquático',f=>['acro','atle','pilo','refl','sobr'].map(k=>['sk:'+k,Math.max(1,at(f,'car'))]),f=>`+${Math.max(1,at(f,'car'))} (Carisma) em Acrobacia, Atletismo, Pilotagem, Reflexos e Sobrevivência na água`);
lem(PI,'Capitão',f=>`tripulação ${npi(f)>=11?'mestre':npi(f)>=5?'veterana':'iniciante'}${npi(f)>=8?'; comandá-la custa uma ação a menos':''}`);
lem(PI,'Insolência','como o bucaneiro básico: veja Audácia e Insolência na ficha de bucaneiro');
uso(PI,'Rei dos Piratas',15,'1/cena, ação completa: comanda a embarcação por 1d4+2 rodadas (um efeito diferente por rodada)');

/* =============================== TUTOR =============================== */
const ntu=f=>nv(f,'tutor'),faces=['d4','d6','d8','d10','d12'];
uso(TU,'Instruções de Guerra',2,f=>{const t=dR(20)+num(D_(f).sk.guer.tot),b=Math.floor(Math.max(0,t)/10);return `Guerra ${t}: aliados em alcance curto +${b} no ataque e no dano até o início do seu próximo turno (1/rodada, ação padrão)`},{rot:'dar ordens (2 PM)'});
lem(TU,'Orientações',f=>`ao Ajudar com perícia mental: 2 PM dão +1d4 ao alvo; +1 PM por categoria acima (máx. ${faces[Math.min(4,Math.floor((ntu(f)-1)/4))]})${ntu(f)>=5?'; pode usar nos próprios testes':''}`);
uso(TU,'Dialética',2,'ao usar Palavras Afiadas (+2 PM): teste de Conhecimento; o alvo faz um só teste de Vontade contra Diplomacia/Intimidação e Conhecimento');
lem(TU,'Traça de Livros','dobra os bônus de Coleções de Livros e de habilidades ligadas a locais com livros e pergaminhos');
lem(TU,'Sábio Irrefutável','20º nível: quem cai com Palavras Afiadas passa a lutar do seu lado; use Instruções ou Orientações uma segunda vez por 1 PM');

/* =============================== EMINENTE =============================== */
const nem=f=>nv(f,'eminente'),inq=f=>2+Math.floor(Math.max(0,nem(f)-1)/5);
passivo(EM,'A Lei do Fim',f=>tem(f,EM,'Eu Sou a Verdade')?{}:{'resc:magia':-5,'resc:frio':-5});
passivo(EM,'Discernimento',(f,atr)=>nem(f)>=9?{'sk:conh':atr.sab,'sk:inve':atr.sab}:{});
uso(EM,'Inquisição',2,f=>`marca em alcance curto: +${inq(f)} no ataque e no dano (armas de fogo)${nem(f)>=6?`; ignora RD ${nem(f)>=11?10:5}`:''}. Uma marca por vez`,{rot:'marcar (2 PM)',ef:f=>[['atk',inq(f)],['dano',inq(f)]]});
uso(EM,'Inquisição',2,f=>`arma de fogo contra o marcado: some Sabedoria (+${at(f,'sab')}) neste ataque`,{rot:'Sab no ataque (2 PM)'});
uso(EM,'Transmitir Verdade',1,'ataque com arma de fogo: vale como mágico (atinge incorpóreos) e +1 dado de dano contra espíritos e mortos-vivos');
lem(EM,'Eu Sou a Verdade','1/cena: escolher 20 em um teste (menos ataque), anular um dano ou uma condição; remove as penalidades de A Lei do Fim; duas magias simuladas de encantamento ou ilusão até o 4º círculo');
const n0=PEXT.naturais;
PEXT.naturais=f=>{const L=[...n0(f)];if(tem(f,EM,'Coronhada'))L.push({id:'pexvib-vemc',n:'Coronhada',dano:'1d6',tdano:'Impacto',critA:20,critM:2,atq:'luta',datr:'for',alc:'—',nat:true});return L};

/* =============================== TECELÃO =============================== */
const nte=f=>nv(f,'tecelao'),fiar=f=>C(f,'fiar',0),fmax=f=>Math.max(1,at(f,'sab'));
const pede=(f,n,max)=>{const q=Math.floor(num(prompt(`Cargas de fiar para ${n} (1 a ${max}):`)));return q>=1&&q<=max?q:0};
uso(TE,'Agulha Vinculada',0,f=>`cargas de fiar ${fiar(f)}/${fmax(f)}`,{rot:'acertou: +1 carga',ganho:f=>{setc(f,'fiar',Math.min(fmax(f),fiar(f)+1));return ''}});
uso(TE,'Marca da Presa',0,f=>`cargas de fiar ${fiar(f)}/${fmax(f)}`,{rot:'Marca: +1 carga por PM',ganho:f=>{const q=Math.floor(num(prompt('PM gastos na Marca da Presa (1/cena):')));if(q<1)return ' · nada';setc(f,'fiar',Math.min(fmax(f),fiar(f)+q));return ` · +${q} carga(s)`}});
uso(TE,'Agulha Vinculada',0,'cargas zeradas',{rot:'nova cena',ganho:f=>{setc(f,'fiar',0);return ''}});
const gasta=(n,min,txt)=>uso(TE,n,0,()=>txt,{rot:'gastar cargas',req:f=>fiar(f)<min&&`Faltam cargas de fiar (${fiar(f)}/${min})`,
 ganho:f=>{const q=pede(f,n,fiar(f));if(!q)return ' · nada gasto';setc(f,'fiar',fiar(f)-q);return ` · ${q} carga(s) · restam ${fiar(f)}`}});
gasta('Flechas de Seda',1,'1 flecha por carga; ao atacar, uma flecha causa 2d10 + Sabedoria de perfuração (botão 💥 Usar)');
gasta('Runa de Seda',1,'armadilha: 1d8 de essência por carga usada ao preparar (botão 💥 Usar)');
gasta('Restauração de Seda',1,'ação completa: recupera 2d6+2 PV; +2d6+2 por carga adicional (botão 💥 Usar)');
uso(TE,'Avanço de Seda',0,'ação padrão: ataque à distância em alcance curto; se acertar, você se impulsiona até o alvo (adjacente)');
uso(TE,'Impulso de Seda',0,f=>`investida: some Sabedoria (+${at(f,'sab')}) no ataque e no dano`,{rot:'investida',ef:f=>[['atk',at(f,'sab')],['dano',at(f,'sab')]]});
uso(TE,'Turbilhão de Seda',0,'ação completa: ataque contra todas as criaturas em 3m (incluindo aliados); quem for acertado sofre o dano da agulha');
const manto=f=>{const n=nte(f);return tem(f,TE,'Mestre da Seda')||n>=20?10:1+(n>=2)+(n>=5)+(n>=8)+(n>=11)};
passivo(TE,'Manto do Caçador',f=>paArm(f)?{}:{def:manto(f)});
passivo(TE,'Manto do Errante',(f,atr)=>paArm(f)?{}:{def:lim(atr.sab,nte(f))});
uso(TE,'Manto do Errante',3,'1 carga de fiar: imunidade a dano de queda e +5 em Acrobacia e Atletismo (saltos)',{rot:'saltar (3 PM + 1 carga)',req:f=>fiar(f)<1&&'Sem cargas de fiar',ganho:f=>{setc(f,'fiar',fiar(f)-1);return ''}});
uso(TE,'Manto de Plumídeo',6,'2 cargas de fiar: voo 12m até o fim da cena (segundo salto na mesma ação, sem custo)',{rot:'voar (6 PM + 2 cargas)',req:f=>fiar(f)<2&&'Faltam cargas de fiar',ganho:f=>{setc(f,'fiar',fiar(f)-2);return ''}});
lem(TE,'Agulha Vinculada',f=>`${1+Math.floor(Math.max(0,nte(f)-1)/4)} técnica(s) de seda; a agulha vale como instrumento de alfaiate e soma Sabedoria (+${at(f,'sab')}) no Ofício`);
lem(TE,'Arte Ancestral',f=>`fabrica vestuários superiores e mágicos conforme o manto (${nte(f)>=9?'encanto a cada 4 níveis a partir do 9º':'melhorias nos níveis 2, 5, 8 e 11'})`);
lem(TE,'Mestre da Seda','Defesa do manto vira +10, um terceiro vestuário e a última técnica; Marca da Presa vira ação livre');

/* =============================== POLIMORFO =============================== */
lig(PO,'Predador Primal','em forma selvagem',()=>[['passo',1]],'armas naturais um passo maior e ignoram 5 de RD; o efeito dobra em terreno natural (e o de Faro Predatório)');
lem(PO,'Polimorfia Real','Forma Selvagem e habilidades associadas deixam de ser mágicas e custam −1 PM; a forma não cai ao ficar inconsciente');

/* =============================== DANO 💥 =============================== */
const pdc=pdConf;
pdConf=function(p){const f=cur();if(p&&!p.dn&&f){
 if(p.s==GL&&p.n=='Foice da Ceifadora'){const v=virt(f),op=[{n:'Zênite Glorioso ativo (sem custo)',pm:-3,grp:'zen'}];
  if(tem(f,GL,'Bênção de Ýutnar'))op.push({n:'Ýutnar: contra dragão, devoto ou espírito divino',add:'1d8',grp:'yut'});
  return {d:(1+v)+'d8+@sab',pm:3,tp:'',esc:'',ed:'',rs:`some Carisma (+${at(f,'car')}) no ataque; +1d8 por Virtude Paladinesca (${v})`,metade:false,pre:'mv-foice',op}}
 if(p.s==VG&&p.n=='Golpe Profano'){const op=[{n:'Alvo desonesto, corrupto, vilão ou lacaio',add:'1d8',grp:'des'}];
  if(tem(f,VG,'Membrana Profana'))op.push({n:'Membrana Profana (1/rodada)',pm:2,nota:'metade do dano de trevas vira PV temporários para você ou um aliado (cura a partir do 6º nível)'});
  if(tem(f,VG,'Caminho da Dor'))op.push({n:'Caminho da Dor',pm:1,nota:`alvo fatigado (Fort CD ${cdA(f,'car')}); já fatigado, exausto`});
  return {d:'1d8',pm:3,tp:'trevas',esc:'',ed:'',rs:`some Carisma (+${at(f,'car')}) no ataque`,metade:false,pre:'mv-golpe',op}}
 if(p.s==DR&&p.n=='Sopro'){return {d:sopD(f)+'d8',pm:2,tp:'fogo',esc:'',ed:'',rs:'com Presa Perfurante',metade:false,pre:'mv-sopro',op:[{n:'Ácido',tipo:'acido',grp:'tp'},{n:'Eletricidade',tipo:'eletricidade',grp:'tp'},{n:'Frio',tipo:'frio',grp:'tp'}]}}
 if(p.s==PI&&p.n=='"Barril!"')return {d:dBar(f)+'d6',pm:0,tp:'impacto',esc:'',ed:'',rs:`Reflexos (CD ${cdA(f,'car')}) reduz à metade; área de 3m`,metade:true,pre:'mv-barril'};
 if(p.s==EM&&p.n=='Transmitir Loucura')return {d:'2d6',pm:3,tp:'psiquico',esc:'',ed:'',rs:`Vontade (CD ${cdA(f,'sab')}) evita a confusão; usos extras na mesma cena não confundem mais`,metade:false,pre:'mv-loucura'};
 if(p.s==TE&&p.n=='Flechas de Seda')return {d:'2d10+@sab',pm:0,tp:'perfuracao',esc:'',ed:'',rs:'uma flecha por ataque',metade:false,pre:'mv-flecha'};
 if(p.s==TE&&p.n=='Runa de Seda'){const op=[];for(let k=1;k<fmax(f);k++)op.push({n:`+${k} carga(s): +${k}d8`,add:k+'d8',grp:'ru'});
  return {d:'1d8',pm:0,tp:'essencia',esc:'',ed:'',rs:'dano por carga gasta ao preparar',metade:false,pre:'mv-runa',op}}
 if(p.s==TE&&p.n=='Restauração de Seda'){const op=[];for(let k=1;k<fmax(f);k++)op.push({n:`+${k} carga(s): +${k}×(2d6+2)`,add:Array(k).fill('2d6+2').join('+'),grp:'re'});
  return {d:'2d6+2',pm:0,tp:'',esc:'',ed:'',rs:'',metade:false,cura:true,pre:'mv-resto',op}}}
 return pdc.apply(this,arguments)};
})();
