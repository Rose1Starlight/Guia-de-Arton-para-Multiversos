/* Segunda camada das raças do Mitos: bônus situacionais (liga/desliga), magias e poderes concedidos,
   tamanho e deslocamento, perícias treinadas, imunidades a condições e o restante dos usos. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,passivo,achar,nivel,pat,cd,sks,T}=MITOSR;
const A='Amálgamo',S='Soberano',V='Vanir',Vo='Volün',G='Golem',M='Maravilha Mecânica: ';
const RESIST=['fort','refl','vont'],INT=['conh','guer','inve','mist','nobr'],CAR=['ades','atua','dipl','enga','inti','joga'];
const ef=(L,v)=>L.map(a=>[a,v]);
const res=v=>ef(['res'],v),per=(L,v)=>L.map(k=>['sk:'+k,v]);

/* ---------- bônus e penalidades que só valem em certa situação: botão sem custo ---------- */
const sit=(s,n,rot,fn,txt)=>ACOES.push([s,n,{pm:0,rot,ef:fn,txt:()=>txt}]);
const colmeia=(s,n)=>{sit(s,n,'vs tormenta/frio/pólvora',()=>res(-5),'−5 em resistências (desligue depois)');sit(s,n,'vs arma de fogo',()=>[['def',-2]],'−2 na Defesa (desligue depois)')};
colmeia('Altivo','Preço da Liberdade');colmeia('Andarilho','Preço da Liberdade');
sit('Altivo',"Criatura d'O Fim",'teste puro de Int',()=>[['per',1]],'+1 neste teste de Inteligência');
sit('Andarilho','Olhos Violáceos','com assustar já como movimento',()=>[['sk:inti',3]],'Intimidação sobe para +5');
sit('Dampíro','Dom Noturno','resistência mental',()=>res(2),'+2 contra efeitos mentais');
sit('Dampíro','Notívago','sem descanso no caixão',()=>[['per',-2],['atk',-2],['res',-2]],'−2 em todos os testes (fome)');
sit('Eirin','Bênção: Guerreiro da Honra','contra desonesto',f=>[['def',1+pat(f)],['atk',1+pat(f)],['dano',1+pat(f)]],'bônus contra criatura desonesta');
sit('Envar','Inquebrável','com 0 PV ou menos',f=>achar(f,'Envar','Verdadeiro Herói')?[['per',2],['atk',2],['res',2],['dano',2]]:[['per',-5],['atk',-5],['res',-5]],'estado de 0 PV (Verdadeiro Herói já considerado)');
sit('Envar','Virtuoso','código violado',()=>[['per',-5],['dano',-5]],'−5; PM zeram e habilidades de raça param');
sit('Arachne','Natureza Obscura','no subterrâneo',()=>per(['perc','sobr'],2),'+2 Percepção e Sobrevivência');
sit('Alratann','Criatura Fúngica','no subterrâneo',()=>per(['perc','sobr'],2),'+2 Percepção e Sobrevivência');
sit(T('Tecelões'),'Cria dos Túneis','no subterrâneo',()=>per(['perc','sobr'],2),'+2 Percepção e Sobrevivência');
sit('Oni','Ogro de Jade','vs doença/veneno',()=>res(2),'+2 em resistências');
sit('Oni','Valentão do Leste','com clava/maça/tacape/tetsubo',()=>[['atk',2],['dano',2],['sk:inti',2]],'+2 ataque, dano e Intimidação (aumento de passo no 7º à mão)');
sit("Pang'rokk",'Quadrúpede','carregando cavaleiro',()=>[['per',-2],['atk',-2]],'−2 em testes');
sit(T('Baratas'),'Vigor Sobrenatural','vs efeito mundano',()=>res(2),'+2 em resistências');
sit(T('Besouros'),'Élitros','saltar',()=>[['sk:atle',5]],'+5 em Atletismo para saltar');
sit(T('Louva-Deuses'),'Élitros','saltar',()=>[['sk:atle',5]],'+5 em Atletismo para saltar');
sit(T('Grilos'),'Saltador','saltar',f=>[['sk:atle',num(derive(f).atr.car)]],'Carisma em Atletismo; deslocamento +6m no salto');
sit(T('Bichos-folha'),'Disfarce Natural','em floresta',()=>[['sk:furt',3]],'Furtividade total +5');
sit(A,'Enxerto: Cobaia de Testes','vs alquímico/doença/veneno',()=>res(2),'+2 em resistências');
sit(A,'Enxerto: Músculos de Gigante','manobra',()=>[['sk:luta',2]],'+2 em manobra');
sit(A,'Enxerto: Músculos de Gigante','dano corpo a corpo',()=>[['dano',2]],'+2 de dano');
sit(A,'Enxerto: Tenacidade Elevada','vs movimento',()=>res(2),'+2 em resistências');
sit(S,'Função: Cientista','vs medo/mental',()=>res(2),'+2 (use o outro botão se mundano)');
sit(S,'Função: Cientista','vs medo/mental mundano',()=>res(5),'+5 em resistências');
sit(S,'Função: Governante','teste social',()=>per(CAR,2),'+2');
sit(S,'Função: Governante','social vs criaturas d\'O Fim',()=>per(CAR,5),'+5');
sit(S,'Dom do Fim: Misoteísta','vs divino',()=>res(2),'+2; +1d6 psíquico contra devotos, role à parte');
sit(S,'Limitação: Aversão ao Frio','vs frio',()=>res(-5),'−5 e vulnerabilidade a frio');
sit(S,'Limitação: Aversão a Pólvora','vs arma de fogo',()=>[['def',-5]],'−5 na Defesa e dano dobrado');
sit(S,'Limitação: Aversão a Pólvora','vs pólvora',()=>res(-5),'−5 em resistências');
sit(S,'Limitação: Aversão a Tormenta','vs tormenta',()=>res(-10),'−10 em resistências');
sit(V,'Natureza: Energética','vs magia',()=>res(2),'+2 em resistências');
sit(V,'Presente: Proteção Sagrada','vs divino',()=>res(2),'+2 em resistências');
sit(V,'Presente: Proteção Sagrada','vs dragões',f=>[['def',1+pat(f)],['res',1+pat(f)]],'Defesa e resistências contra dracônicos');
sit(V,'Presente: Ceifar Escamas','vs dragões',()=>[],'dano extra 1d8 (1d10 no 7º, 1d12 no 14º), role à parte');
sit(V,'Presente: Voz dos Deuses','com Empatia Selvagem',()=>per(['ades','sobr'],2),'+2');
sit(G,'Chassi Arcano','vs magia',()=>res(2),'+2; magias de Defesa +1 à mão');
sit(G,'Chassi Sintético','disfarce de humanoide',()=>[['sk:enga',10]],'+10 em Enganação');
sit(G,M+'Inoxidável','vs clima',()=>res(2),'+2 em resistências');
sit(Vo,'Base (Volün)','disfarce de arma',()=>[['sk:enga',20]],'+20 em Enganação');

/* ---------- usos restantes ---------- */
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const pm1d6=f=>{const v=dR(6),max=derive(f).pmMax;f.pm.v=Math.min(max,num(f.pm.v)+v);return v};
for(const s of ['Altivo','Andarilho',S])uso(s,'Psicofagia',0,'recupera 1d6 PM (se resistiu a magia, ajuste para o círculo)',{ganho:f=>` · +${pm1d6(f)} PM`});
uso('Altivo','Essência de Savos',2,'o dano da magia vira essência (1/rodada)');
uso('Altivo','Aprendizado de Ancano',3,'aprende até o fim da cena a magia contramagicada (adicione na aba Magias)');
uso('Altivo','Compreensão de Ocato',0,'1ª habilidade mágica da cena custa −1 PM até o fim da cena (desconte à mão)');
uso('Andarilho',"Passos d'O Fim",0,'movimento: teletransporte até 12m; não caminha, corre, salta nem investe');
uso('Andarilho','Ameaça Alienígena',0,'assustar com dois dados; se vencer por 10+, 1d6 psíquico a cada 5 do resultado (máx. Int)');
uso('Aenir','Sangue de Dragão',0,'Herança Dracônica e uma bênção de Kallyadranoch (Ameaças de Arton, p. 151)');
uso('Alraune','Mãe Natureza',0,'em floresta: +2 no limite de PM e na CD das magias da Bênção');
uso('Arachne','Sentido Aranha',0,'não pode ser surpreendido nem flanqueado; percepção às cegas');
uso('Valquíria','Guardiã da Vitória',0,'até 2 adjacentes: ataques contra eles têm 50% de chance de mirar você');
uso(T('Corídalos'),'Grandes Asas',0,'paira 12m; inimigos em alcance curto ficam abalados');
uso(T('Pulgas'),'Parasita',0,'Luta oposta para grudar; alvo perde 1d12 PV por turno; ao soltar, cura até nível×5');
uso(T('Bichos-folha'),'Esguio',0,'+1 por dado de impacto sofrido; alcance +1,5m');
uso(T('Mariposas'),'Vislumbre da Luz',0,(f,D)=>`ao ver luz mágica: Vontade CD ${15+D.meio} ou fascinado`);
uso(T('Baratas'),'Controle de Pragas',0,'come algo e recupera PV',{cura:()=>dR(6)});
uso('Mestiço','Diferente',0,'perícia treinada e habilidade de outra raça (adicione pelo Compêndio)');
for(const [n,sk] of [['Origem: Homúnculo','homúnculo: habilidade de raça humanoide pelo Compêndio'],['Origem: Revenã','revenã: cura de luz causa dano; trevas recupera']])uso(A,n,0,sk);
uso(A,'Limitação: Alma Fragmentada',0,f=>`resultado ${dR(6)} no d6: aplique a penalidade do texto até o fim da aventura`);
uso(S,'Dom do Fim: Bioalquimia Orgânica',0,'item alquímico perde 3 PV (até T$ 50 por patamar)',{pv:3});
uso(S,'Dom do Fim: Bioalquimia Superior',1,'poção: 3 PV e 1 PM por custo em PM da poção (repita por PM)',{pv:3});
uso(S,'Repressão Mental',0,'reação: use Invasão Mental em alcance médio contra a origem');
uso(V,'Essência Divina',0,'uma dádiva de Deuses de Arton (p. 234), deus menor de status 1');
uso(Vo,'Dom Esotérico: Eco dos Arcanos',4,'repete a magia do portador (+4 PM além do custo dela)');
uso(Vo,'Dom Esotérico: Prestação de Essência',0,f=>`portador usa até ${Math.max(0,num(derive(f).atr.car))} dos seus PM para aprimorar`);
uso(Vo,'Dom da Alma: Simbiose',0,'magias em você vão para o portador; ele lança uma sua com seus PM');
uso(Vo,'Dom da Alma: Dignidade',0,(f,D)=>`quem pegar contra sua vontade: Vontade CD ${cd(f,D,'car')} ou larga e fica pasmo`);
uso(G,M+'Sopro Elemental',0,'o sopro pode ser ácido, eletricidade, frio, luz ou trevas, com a condição correspondente');
uso(G,M+'Redefinir Propósito',0,'8 horas: troque o poder geral de Propósito de Criação');
uso(G,M+'Laboratório Vivo',0,'seu corpo conta como instrumentos de alquimista; ácido +1 dado');

/* ---------- passivos que faltavam ---------- */
const penArm=f=>(f.inv||[]).filter(i=>i.eq&&(i.tipo=='armadura'||i.tipo=='escudo')).reduce((a,i)=>a+num(i.pen),0);
const PEN=['sk:acro','sk:furt','sk:ladi'];
const soma=(s,n,fn)=>{const ant=PA[n];PA[n]=(f,atr,p)=>{const a={...(ant?ant(f,atr,p):{})};if(p.s==s)for(const [k,v] of Object.entries(fn(f,atr,p)))a[k]=(a[k]||0)+v;return a}};
soma('Dampíro','Predador Sorrateiro',f=>({'sk:furt':-penArm(f)}));
soma(T('Besouros'),'Quitina',()=>Object.fromEntries(PEN.map(k=>[k,-2])));
soma(A,'Enxerto: Exoesqueleto de Ferro',()=>Object.fromEntries(PEN.map(k=>[k,-2])));

/* trocar o atributo-chave: soma a diferença quando o novo é maior que Carisma (vale para a perícia no padrão) */
const troca=(L,a,atr)=>Object.fromEntries(L.map(k=>['sk:'+k,Math.max(0,atr[a]-atr.car)]));
soma('Averiano','Bênção do Pai-Mestre',(f,atr)=>troca(['inti'],'con',atr));
soma("Pang'rokk",'Brutamontes',(f,atr)=>troca(['inti'],'con',atr));
soma(S,'Dom do Fim: Telepata',(f,atr)=>troca(['dipl','enga','inti'],'int',atr));
sit('Dampíro','Retrato da Ruína','arma leve/ágil ou trevas',f=>[['dano',num(derive(f).atr.car)]],'Carisma no dano');
uso('Eirin','Bênção: Contra a Corrente',1,'caminha sobre as águas por 1 rodada; natação 9m');
uso('Eirin','Bênção: Corpo de Nuvem',1,'voo 12m por 1 rodada, vulnerável; sem voar, paira com 9m');
uso("Pang'rokk",'Bala de Canhão',0,'investida escavando: alvo surpreendido; se acertar, dano das garras +2d8 de impacto');
uso('Dullahan','Ginete da Não Vida',0,'montado: alabarda/gadanho em uma mão; Intimidação no lugar de Cavalgar');
uso(T('Corídalos'),'Nadador Natural',0,(f,D)=>`natação 9m; fôlego +${Math.max(1,D.meio)} rodadas`);
uso(T('Pulgas'),'Saltador Grudento',0,'escalada igual ao deslocamento; dobro do deslocamento para saltar');

/* o próprio volün como arma */
const FORMATO=[['Formato: Cortante','Corte',19,2],['Formato: Concussivo','Impacto',20,3],['Formato: Perfurante','Perfuração',20,2]];
const n0=PEXT.naturais;
PEXT.naturais=f=>{const L=[...n0(f)],x=FORMATO.find(([n])=>achar(f,Vo,n));
 if(x)L.push({id:'pexvib-mrvo',n:'Volün (você como arma)',dano:['1d6','1d8','1d10','1d12'][pat(f)-1],tdano:x[1],critA:x[2],critM:x[3],atq:'luta',datr:'for',alc:'—',nat:true});
 return L};

/* tamanho e deslocamento (só mexem enquanto a ficha está no padrão: Médio / 9m) */
const TAMR=[['Arachne','Corpo Aracnídeo','gra'],['Jötun','Grande Ancião','gra'],["Pang'rokk",'Brutamontes','gra'],[T('Besouros'),'Quitina','gra'],
 [T('Pulgas'),'Fofucho','peq'],['Gatamigo','A Fofura de um Gato','peq'],[A,'Tamanho: Minúsculo','min'],[A,'Tamanho: Pequeno','peq'],[A,'Tamanho: Grande','gra'],
 [S,'Tamanho: Pequeno','peq'],[S,'Tamanho: Grande','gra'],[V,'Tamanho: Pequeno','peq'],[V,'Tamanho: Grande','gra'],[G,M+'Kentauros','gra']];
const DESL=[[T('Besouros'),'Quitina',6],[T('Pulgas'),'Fofucho',6],['Gatamigo','A Fofura de um Gato',12],[A,'Tamanho: Minúsculo',6],[A,'Tamanho: Pequeno',6],[S,'Tamanho: Pequeno',12],[V,'Tamanho: Pequeno',6]];
const rx0=rxTam;
rxTam=function(f){const t=rx0.apply(this,arguments);if(t!='med')return t;const x=TAMR.find(([s,n])=>achar(f,s,n));return x?x[2]:t};
for(const [s,n,v] of DESL)soma(s,n,f=>num(f.desl)==9?{desl:v-9}:{});

/* perícias treinadas */
const TREINO=[['Arachne','Fiandeira','ofic'],[T('Grilos'),'Canto Fascinante','atua'],[T('Tecelões'),'Tecelão Natural','ofic']];
const pa0=paAplica;
paAplica=function(f,E,atr){const tr=pa0.apply(this,arguments);
 for(const [s,n,k] of TREINO){const p=achar(f,s,n);if(!p)continue;
  const id=k=='ofic'?Object.keys(f.per||{}).find(i=>/alfaiat/i.test(f.per[i].n||'')):k;if(!id)continue;tr.add(id);if(k=='ofic')E['sk:'+id]=(E['sk:'+id]||0)+2}
 return tr};

/* imunidades: os efeitos automáticos do VTT deixam de aplicar a condição */
const medo=['abalado','apavorado'],cansaco=['fatigado','exausto'];
const IMU=[['Aenir','Desassombrado',medo],['Dullahan','Desassombrado',medo],['Dullahan','Natureza Amaldiçoada',cansaco],['Dampíro','Criatura das Trevas',cansaco],
 [A,'Origem: Homúnculo',cansaco],[A,'Origem: Mutante',cansaco],[A,'Origem: Revenã',cansaco],[S,'Dom do Fim: Longevidade Alquímica',cansaco],[Vo,'Base (Volün)',cansaco],
 ['Arachne','Sentido Aranha',['surpreendido']],[T('Libélulas'),'Visão Ampla',['surpreendido']],[V,'Presente: Sentidos Naturais',['surpreendido']]];
const im0=PEXT.imune;
PEXT.imune=(t,id)=>{let f=null;try{f=vtFicha(t)}catch(e){}return (!!f&&IMU.some(([s,n,L])=>L.includes(id)&&achar(f,s,n)))||im0(t,id)};

/* ---------- magias e poderes concedidos ---------- */
const magia=n=>(CATALOGO.mag||[]).find(x=>x.n==n);
const livres=t=>(CATALOGO.mag||[]).filter(x=>x.ci==1&&(x.t==t||x.t=='uni')).map(x=>x.n);
const FIXAS=[['Aenir','Guerreiro Draconiano','Concentração de Combate'],['Alraune','Pó do Sono','Sono'],['Arachne','Fiandeira','Teia'],['Jötun','Filosofia Jötnar','Compreensão'],
 ['Jötun','Visão dos Gigantes','Augúrio'],[T('Mariposas'),'Presságio','Orientação'],[T('Corídalos'),'Aura de Inocência','Santuário'],[T('Tecelões'),'Tecelão Natural','Teia'],
 ['Eirin','Bênção: Olhos Vazios','Visão Mística'],['Eirin','Olhos da Verdade','Visão da Verdade'],['Dampíro','Manto das Sombras','Invisibilidade'],[S,'Dom Abissal','Orbe do Oceano']];
const BENCAO=['Arsenal de Allihanna','Caminhos da Natureza','Controlar Plantas'];
const ESCM=[['Alraune','Bênção da Floresta',2,()=>BENCAO],['Eirin','Bênção: Magia Celestial',1,()=>livres('div')],[A,'Enxerto: Cérebro Amplificado',1,()=>livres('arc')],
 [S,'Dom do Fim: Biomecânica Arcanóide',1,()=>livres('arc')],[V,'Presente: Fração de um Poder Divino',1,()=>livres('div')],[G,'Fonte de Energia Arcana',1,()=>livres('arc')]];
const PODERES=[['Gatamigo','A Fofura de um Gato','Aparência Inofensiva'],[T('Grilos'),'Canto Fascinante','Balada Fascinante'],["Pang'rokk",'Quadrúpede','Carga de Cavalaria'],
 ['Dampíro','Presença Majestosa (Vampiro)','Presença Aristocrática'],
 [G,M+'Braços Extras','Quatro Braços'],[G,M+'Cabeça Extra','Duas Cabeças']];
function conceder(f){
 if(!f||!Array.isArray(f.mag)||!Array.isArray(f.pod))return;
 const quer=new Map();
 for(const [s,n,m] of FIXAS)if(achar(f,s,n))quer.set(m,n);
 for(const [s,n,q] of ESCM){const p=achar(f,s,n);if(p)(p.mrMag||[]).slice(0,q).forEach(m=>m&&quer.set(m,n))}
 const antes=f.mag.length;
 f.mag=f.mag.filter(x=>!x.mr||quer.has(x.n));
 const feito=f.mrFeito||(f.mrFeito={});
 for(const k of Object.keys(feito))if(k.startsWith('m:')&&!quer.has(k.slice(2)))delete feito[k];
 for(const [m] of quer){const src=magia(m);if(!src||feito['m:'+m])continue;feito['m:'+m]=1;
  if(!f.mag.some(x=>x.n==m))f.mag.push({...JSON.parse(JSON.stringify(src)),id:uid(),mr:1})}
 for(const [s,n,alvo] of PODERES){const k='p:'+alvo;
  if(achar(f,s,n)){if(feito[k])continue;const src=CATALOGO.pod.find(x=>x.n==alvo);if(!src)continue;feito[k]=1;
   if(!f.pod.some(x=>x.n==alvo))f.pod.push({...JSON.parse(JSON.stringify(src)),id:uid(),mr:1})}
  else if(feito[k]){delete feito[k];f.pod=f.pod.filter(x=>!(x.mr&&x.n==alvo))}}}
const d0=window.derive;
window.derive=function(f){try{conceder(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
const h0=paHTML;
paHTML=function(f,p){let h=h0.apply(this,arguments);const x=f&&p&&ESCM.find(([s,n])=>p.s==s&&p.n==n);
 if(x)for(let i=0;i<x[2];i++)h+=`<p class="dica">Magia ${i+1}: <select data-mrmag="${p.id}" data-i="${i}"><option value="">escolha…</option>${x[3]().filter(magia).map(m=>`<option${(p.mrMag||[])[i]==m?' selected':''}>${esc(m)}</option>`).join('')}</select></p>`;
 return h};
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.mrmag;if(!id)return;const f=cur(),p=f&&f.pod.find(x=>x.id==id);
 if(p){(p.mrMag=p.mrMag||[])[+e.target.dataset.i]=e.target.value;save();renderFichas()}});
})();
