/* Automação das raças do Mitos de Arton (atual): Altivo, Andarilho, Averiano, Dampíro, Eirin, Envar, Valquíria,
   Aenir, Alraune, Arachne, Dullahan, Jötun, Oni, Pang'rokk, Sósia,
   as 12 tribos de Entoma e as variantes Alratann, Gatamigo, Mumificado e Subjugado,
   as modulares (Amálgamo, Soberano, Vanir, Volün) e as opções de Golem.
   Passivos → PA · ativáveis e usos → botões no cartão Ataques · dano → PD_PRE. Os nomes só valem para a raça certa (p.s). */
(function(){
'use strict';
if(typeof PA!='object'||typeof PEXT!='object')return;
const nivel=f=>f.classes.reduce((a,c)=>a+(+c.niv||0),0),pat=f=>{const n=nivel(f);return n>=17?4:n>=11?3:n>=5?2:1};
const achar=(f,s,n)=>(f.pod||[]).find(p=>p.s==s&&p.n==n&&p.on!==false);
const sks=(L,v)=>Object.fromEntries(L.map(k=>['sk:'+k,v]));

/* ---------- passivos ---------- */
const passivo=(s,n,fn)=>{const ant=PA[n];PA[n]=(f,atr,p)=>p.s==s?fn(f,atr,p):(ant?ant(f,atr,p):{})};
passivo('Altivo',"Criatura d'O Fim",()=>sks(['conh','guer','inve','mist','nobr'],1));
passivo('Andarilho','Olhos Violáceos',()=>({'sk:dipl':-2,'sk:inti':2}));
passivo('Dampíro','Dom Noturno',()=>sks(['acro','cava','furt','inic','ladi','pilo','pont','refl','ades','atua','dipl','enga','inti','joga'],1));
passivo('Dampíro','Predador Sorrateiro',()=>({'sk:furt':5}));
passivo('Dampíro','Passo Vampírico',()=>({desl:3}));
passivo('Dampíro','Resiliência Sombria',()=>({rd:5}));
passivo('Eirin','Herança Celestial',()=>({res:2}));
passivo('Eirin','Bênção: Nobiliarca dos Céus',()=>({'sk:dipl':2,'sk:nobr':2}));
passivo('Eirin','Bênção: Olhos Vazios',()=>({'sk:intu':2,'sk:perc':2}));
passivo('Eirin','Bênção: Passos de Vento',()=>({desl:3}));
passivo('Averiano','Tenacidade Monstruosa',(f,atr)=>({def:paPes(f)?0:Math.max(0,Math.min(atr.con,nivel(f))),pv:atr.sab}));
passivo('Envar','Criação Exterior',(f,atr,p)=>({pv:p.mrAtr?atr[p.mrAtr]:0}));
passivo('Envar','Poder Exterior',(f,atr,p)=>({pm:p.mrAtr?Math.max(0,Math.min(atr[p.mrAtr],nivel(f))):0,pv:2*pat(f)}));
Object.assign(PA_ROT,{pv:'PV',res:'em resistências','sk:conh':'Conhecimento','sk:guer':'Guerra','sk:inve':'Investigação','sk:mist':'Misticismo','sk:nobr':'Nobreza','sk:dipl':'Diplomacia','sk:inti':'Intimidação','sk:furt':'Furtividade','sk:intu':'Intuição','sk:perc':'Percepção','sk:acro':'Acrobacia','sk:cava':'Cavalgar','sk:inic':'Iniciativa','sk:ladi':'Ladinagem','sk:pilo':'Pilotagem','sk:pont':'Pontaria','sk:refl':'Reflexos','sk:ades':'Adestramento','sk:atua':'Atuação','sk:enga':'Enganação','sk:joga':'Jogatina'});

passivo('Aenir','Criação Draconiana',()=>({rd:2}));
passivo('Aenir','Marcas da Ruína',f=>({pv:nivel(f),def:paArm(f)?0:5}));
passivo('Aenir','Desassombrado',()=>({'sk:inti':2}));
passivo('Dullahan','Desassombrado',()=>({'sk:inti':2}));
passivo('Alraune','Criatura Natural',()=>({'rd:acido':5}));
passivo('Oni','Ogro de Jade',()=>({'rd:fogo':5}));
passivo("Pang'rokk",'Brutamontes',f=>({pv:nivel(f)}));
passivo("Pang'rokk",'Rocha Vulcânica',()=>({'rd:fogo':10}));
passivo("Pang'rokk",'Músculos de Ferro',(f,atr)=>({def:paPes(f)?0:Math.max(0,atr.for-(f.def.atr?atr[f.def.atr]:0))}));
passivo('Sósia','Meio Esquisito',()=>({'sk:enga':2,'sk:furt':2}));
Object.assign(PA_ROT,{'rd:acido':'RD ácido'});

const T=t=>'Entoma ('+t+')';
passivo(T('Abelhas'),'Antenas',()=>sks(['inic','perc','refl'],2));
passivo(T('Pulgas'),'Fofucho',()=>({'rd:frio':5,'sk:dipl':2}));
passivo(T('Bichos-folha'),'Disfarce Natural',()=>({'sk:furt':2}));
passivo(T('Besouros'),'Quitina',()=>({def:2,'sk:fort':2}));
passivo(T('Grilos'),'Visão Noturna',()=>({'sk:perc':2}));
passivo(T('Mariposas'),'Presságio',()=>({'sk:intu':2,'sk:mist':2}));
passivo(T('Pernilongos'),'Visão Acelerada',()=>({def:1}));
passivo('Gatamigo','A Fofura de um Gato',(f,atr)=>({'sk:atle':atr.car}));
passivo('Mumificado','Corpo Seco',()=>sks(['ades','atua','dipl','enga','joga'],-2));
passivo('Mumificado','Faixas de Podridão',()=>({rd:5}));
Object.assign(PA_ROT,{'sk:fort':'Fortitude','sk:atle':'Atletismo'});

const A='Amálgamo',S='Soberano',V='Vanir',G='Golem',M='Maravilha Mecânica: ';
passivo(A,'Enxerto: Exoesqueleto de Ferro',()=>({def:2,rd:2}));
passivo(A,'Enxerto: Músculos de Gigante',(f,atr)=>({carga:atr.con}));
passivo(A,'Enxerto: Tenacidade Elevada',()=>({'sk:atle':2,desl:3}));
passivo(A,'Enxerto: Sangue Mutagênico',(f,atr,p)=>p.mrAtr=='pv'?{pv:nivel(f)}:p.mrAtr=='pm'?{pm:Math.ceil(nivel(f)/2)}:{});
passivo(A,'Limitação: Crise de Identidade',()=>sks(['ades','atua','dipl','enga','inti','joga'],-5));
passivo(S,'Função: Guerreiro',f=>({rd:1+pat(f)}));
passivo(S,'Dom do Fim: Apêndices Macabros',()=>({'sk:inti':2}));
passivo(S,'Dom do Fim: Olhos Internos',()=>({'sk:perc':2}));
passivo(V,'Natureza: Metálica',()=>({'rd:impacto':5}));
passivo(V,'Natureza: Energética',f=>({pv:-nivel(f)}));
passivo(V,'Presente: Olhos Místicos',()=>({'sk:intu':2,'sk:perc':2}));
passivo(V,'Presença Natural',()=>({'sk:sobr':2,'sk:mist':2}));
passivo(G,M+'Chassi Reforçado',()=>({rd:2}));
passivo(G,M+'Compartimento Interno',()=>({carga:5}));
passivo(G,M+'Inoxidável',()=>({'rd:acido':5}));
passivo(G,M+'Pernas Fortificadas',()=>({desl:3,'sk:refl':2}));
const PORATR={int:['conh','guer','inve','mist','nobr'],sab:['cura','intu','perc','reli','sobr','vont'],car:['ades','atua','dipl','enga','inti','joga']};
passivo(G,'Fonte de Energia Psíquica',(f,atr,p)=>PORATR[p.mrAtr]?sks(PORATR[p.mrAtr],1):{});
Object.assign(PA_ROT,{carga:'espaços de carga','rd:impacto':'RD impacto','sk:sobr':'Sobrevivência','sk:cura':'Cura','sk:reli':'Religião','sk:vont':'Vontade'});

const ESCOLHA={'Amálgamo|Enxerto: Sangue Mutagênico':['pv','pm'],'Golem|Fonte de Energia Psíquica':['int','sab','car'],'Envar|Criação Exterior':['int','sab','car'],'Envar|Poder Exterior':['for','des','con']};
const h0=paHTML;
paHTML=function(f,p){let h=h0.apply(this,arguments).replace(/\+-/g,'−');const o=p&&ESCOLHA[p.s+'|'+p.n];
 if(f&&o)h+=`<p class="dica">Escolha: <select data-mratr="${p.id}"><option value="">escolha…</option>${o.map(k=>`<option value="${k}"${p.mrAtr==k?' selected':''}>${k.toUpperCase()}</option>`).join('')}</select></p>`;
 return h};

/* ---------- dano (botão 💥 Usar) ---------- */
PD_PRE['bencao: canalizar relampago']={d:'2d8+2',pm:2,tp:'eletricidade',esc:'',ed:'',rs:'Reflexos (CD Sab) reduz à metade',metade:true,pre:'mr-relampago'};
const ops0=pdOps;
pdOps=function(f,p,dn){const L=ops0.apply(this,arguments);
 if(p.s=='Eirin'&&p.n=='Bênção: Canalizar Relâmpago'&&!p.dn)for(let k=1;k<=Math.floor((nivel(f)-1)/4);k++)
  L.push({k:'mr:'+k,n:`+${k} PM: +${k}d8+${k}`,pm:k,add:`${k}d8+${k}`,grp:'mr'});
 return L};
/* CD por atributo próprio do poder */
const CDK={'Amálgamo|Deflagração Eletromagnética':'con','Soberano|Dom do Fim: Absorver Bioenergia':'int','Soberano|Dom do Fim: Invasão Mental':'int','Entoma (Pernilongos)|Picada':'con','Eirin|Bênção: Canalizar Relâmpago':'sab','Aenir|Voz Draconiana':'for',"Pang'rokk|Carapaça Mineral":'con','Arachne|Ósculo da Viúva':'con'};
const mod0=pdModelo;
pdModelo=function(){const m=mod0.apply(this,arguments),k=CDK[PD.p.s+'|'+PD.p.n];
 if(k){const D=derive(PD.f);m.cd+=num(D.atr[k])-num(D.atr[(PD.f.aj&&PD.f.aj.cdAtr)||'int'])}
 return m};
PD_PRE['deflagracao eletromagnetica']={d:'6d6',pm:4,tp:'eletricidade',esc:'',ed:'',rs:'Reflexos (CD Con) reduz à metade e evita atordoar (1/cena)',metade:true,pre:'mr-deflag'};
PD_PRE['dom do fim: absorver bioenergia']={d:'2d6',pm:2,tp:'',esc:'',ed:'',rs:'Fortitude (CD Int) reduz à metade; você recupera metade da perda',metade:true,pre:'mr-bio'};
PD_PRE['dom do fim: invasao mental']={d:'2d8+2',pm:3,tp:'psiquico',esc:'',ed:'',rs:'Vontade (CD Int) reduz à metade e evita a condição',metade:true,pre:'mr-invasao'};
PD_PRE['picada']={d:'2d6',pm:2,tp:'',esc:'',ed:'',rs:'Fortitude (CD Con) reduz à metade; você recupera metade da perda',metade:true,pre:'mr-picada'};
PD_PRE['voz draconiana']={d:'1d12',pm:1,tp:'fogo',esc:'',ed:'',rs:'Reflexos (CD For) reduz à metade e evita o efeito',metade:true,pre:'mr-voz'};
PD_PRE['carapaca mineral']={d:'6d6+@con',pm:3,tp:'perfuracao',esc:'',ed:'',rs:'Reflexos (CD Con) reduz à metade',metade:true,pre:'mr-carapaca'};
PD_PRE['osculo da viuva']={d:'2d6',pm:2,tp:'veneno',esc:'',ed:'',rs:'Fortitude (CD Con) reduz à metade e evita as condições',metade:true,pre:'mr-osculo'};
const ops1=pdOps;
pdOps=function(f,p,dn){const L=ops1.apply(this,arguments);if(p.dn)return L;
 const esc=(n,add,pre)=>{if(p.s=='Soberano'&&p.n==n)for(let k=1;k<=Math.floor((nivel(f)-1)/4);k++)L.push({k:pre+k,n:`+${k} PM: +${add(k)}`,pm:k,add:add(k),grp:pre})};
 esc('Dom do Fim: Absorver Bioenergia',k=>k+'d6','ab:');esc('Dom do Fim: Invasão Mental',k=>`${k}d8+${k}`,'iv:');
 if(p.s=='Entoma (Pernilongos)'&&p.n=='Picada')for(let k=1;k<=Math.floor((nivel(f)-1)/4);k++)L.push({k:'pc:'+k,n:`+${k} PM: +${k}d5`,pm:k,add:k+'d5',grp:'pc'});
 if(p.s=='Aenir'&&p.n=='Voz Draconiana'){
  for(let k=1;k<num(derive(f).atr.for);k++)L.push({k:'vz:'+k,n:`+${k} PM: +${k}d12`,pm:k,add:k+'d12',grp:'vz'});
  L.push({k:'vz:frio',n:'Frio (lento)',tipo:'frio',grp:'tp'},{k:'vz:imp',n:'Impacto (empurra 6m)',tipo:'impacto',grp:'tp'})}
 if(p.s=='Arachne'&&p.n=='Ósculo da Viúva')for(let k=1;k<=Math.floor((nivel(f)-1)/4);k++)L.push({k:'os:'+k,n:`+${k} PM: +${2*k}d6`,pm:k,add:2*k+'d6',grp:'os'});
 return L};

/* ---------- ativáveis (ef) e usos (lembrete no chat, cobra PM) ---------- */
const cd=(f,D,k)=>10+D.meio+D.atr[k]+PEXT.cdExtra(f,D);
const ACOES=[
 ['Valquíria','Asas de Ferro',{pm:1,ef:()=>[['def',2],['sk:refl',2]],txt:()=>'voo 12m por 1 rodada (desligue depois)'}],
 ['Eirin','Bênção: Passos de Vento',{pm:2,ef:()=>[['desl',3]],txt:()=>'bônus de deslocamento dobrado por 1 rodada (desligue depois)'}],
 ['Eirin','Forma Celestial',{pm:10,ef:()=>[['atr:for',4],['atr:des',5],['rd:eletr',15]],txt:()=>'voo 18m, Enorme (mude o tamanho à mão), mordida/garra 1d10 (19)'}],
 ['Envar','Bravura do Herói',{pm:6,ef:f=>[['rd',nivel(f)>=17?10:5]],txt:f=>`RD ${nivel(f)>=17?10:5}/mágico e cura acelerada ${nivel(f)>=17?10:5} (sustentada)`}],
 ['Dampíro','Forma de Lobo',{pm:3,ef:()=>[['desl',3]],txt:()=>'Médio, mordida 1d6; demais efeitos da Forma Selvagem Feroz à mão'}],
 ['Dampíro','Forma de Morcego',{pm:3,txt:()=>'Minúsculo, deslocamento 3m, voo 12m; termina se atacar, lançar magia ou sofrer dano'}],
 ['Dampíro','Cura Acelerada',{pm:1,cura:f=>nivel(f)>=11?10:5,txt:f=>`recupera ${nivel(f)>=11?10:5} PV (início do turno)`}],
 ['Dampíro','Dominação Vampírica',{pm:3,txt:(f,D)=>`Vontade CD ${cd(f,D,'car')}: confuso, enfeitiçado, fascinado ou sem memória`}],
 ['Dampíro','Garras',{pm:1,txt:()=>'ataque extra com uma garra livre (1/rodada)'}],
 ['Eirin','Bênção: Presença Celestial',{pm:0,txt:(f,D)=>`Vontade CD ${cd(f,D,'sab')}: fascinado 1 rodada (desonesto: abalado)`}],
 ['Envar','Espada do Herói',{pm:f=>achar(f,'Envar','Arma Heróica')?1:2,txt:f=>`+${achar(f,'Envar','Arma Heróica')?'1d12':'1d8'} de luz com a espada até o fim da cena (role à parte)`}],
 ['Valquíria','Lança da Princesa',{pm:f=>achar(f,'Valquíria','Arma Real')?1:2,txt:f=>`+${achar(f,'Valquíria','Arma Real')?'1d12':'1d8'} de luz com a lança até o fim da cena (role à parte)`}],
 ['Valquíria','Lança da Justiça',{pm:5,txt:()=>'some ao custo da Lança da Princesa: dano de luz vira +2d12, aura solar 9m'}],
 ['Altivo','Códice de Magnus',{pm:1,txt:f=>`+${['1d6','1d8','1d10','1d12'][pat(f)-1]} de dano psíquico na habilidade mágica (role à parte)`}],
 ['Andarilho','Fuga Espacial',{pm:2,txt:()=>'teletransporte para fora do efeito (1/rodada)'}],
 ['Averiano','Caçador de Kaijus',{pm:1,txt:()=>'+1d6 por categoria de tamanho acima da sua (não vale contra humanoides)'}],
 ['Valquíria','Dama da Vitória',{pm:5,aventura:true,txt:()=>'reduz a 0 o dano letal em um aliado em alcance curto'}],
 ['Valquíria','Recusar-se a Morrer',{pm:5,aventura:true,txt:()=>'Vontade (CD = dano); se passar, dano 0'}],
 ['Aenir','Armas do Rei',{pm:f=>achar(f,'Aenir','Arma Dracônica')?1:2,txt:f=>`+${achar(f,'Aenir','Arma Dracônica')?'1d12':'1d8'} de essência (não vale para espada, lança ou martelo; role à parte)`}],
 ['Alraune','Espinhos da Rosa',{pm:f=>2+extra(f),ef:f=>[['dano',2+extra(f)]],txt:f=>`adjacentes sofrem ${1+extra(f)}d6 de perfuração no início do turno`}],
 ['Alraune','Topor',{pm:2,txt:(f,D)=>`Fortitude CD ${cd(f,D,'car')} ou enfeitiçado (hostis +5)`}],
 ['Arachne','Patas Armadeiras',{pm:1,txt:()=>'ataque extra com as patas (1/rodada)'}],
 ['Arachne','Dona Aranha',{pm:3,txt:()=>'seis proles, dano 1d8+1; não atuam em combate'}],
 ['Dullahan','Chama Fria',{pm:3,txt:()=>'+1d8 de frio em armas até o fim da cena (role à parte)'}],
 ['Dullahan','Investida Aterrorizante',{pm:2,txt:()=>'Intimidação para assustar em alcance curto, ação livre'}],
 ['Jötun','Grande Ancião',{pm:1,txt:()=>'use Sabedoria no lugar de Inteligência neste teste'}],
 ['Jötun','Olhos Cristalinos',{pm:1,txt:()=>'percepção às cegas aumenta um passo até o fim da cena'}],
 ['Jötun','Velocidade Paracronal',{pm:3,txt:()=>'ação de movimento adicional até o fim da cena'}],
 ['Oni','Aversão a Desonra',{pm:1,txt:()=>'+1d6 de eletricidade contra desonestos ou devotos de energia negativa (role à parte)'}],
 ['Oni','Chifres Venenosos',{pm:1,txt:()=>'ataque extra com chifres; se acertar, +1d6 PV por veneno'}],
 ["Pang'rokk",'Malhado',{pm:2,txt:(f,D)=>`RD ${D.atr.for} contra este ataque (1/rodada)`}],
 ['Sósia','Metamorfo',{pm:3,txt:()=>'assume a forma de um humanoide do seu tamanho'}],
 ['Sósia','Eu Sou Você',{pm:1,txt:()=>'treinado na perícia neste teste'}],
 [T('Abelhas'),'Ferrão',{pm:1,txt:()=>'ataque extra com o ferrão (1/rodada)'}],
 [T('Libélulas'),'Mordida',{pm:1,txt:()=>'ataque extra com a mordida (1/rodada)'}],
 [T('Besouros'),'Grande Chifre',{pm:1,txt:()=>'ataque extra com o chifre (1/rodada)'}],
 [T('Louva-Deuses'),'Garras',{pm:1,txt:()=>'ataque extra com as garras (1/rodada)'}],
 ['Entoma','Produzir Mel',{pm:3,txt:()=>'uma dose de mel: recupera 2d4+4 PV em quem consumir (anote no inventário)'}],
 [T('Abelhas'),'Asas',{pm:1,txt:()=>'voo 12m por 1 rodada, vulnerável'}],
 [T('Pernilongos'),'Asas',{pm:1,txt:()=>'voo 12m por 1 rodada, vulnerável'}],
 [T('Libélulas'),'Velocista Alado',{pm:2,ef:()=>[['def',2],['sk:refl',2]],txt:()=>'voo 18m por 1 rodada (desligue depois)'}],
 [T('Mariposas'),'Asas Deslumbrantes',{pm:1,txt:(f,D)=>`voo 12m por 1 rodada; sobrevoado: Reflexos CD ${cd(f,D,'con')} ou ofuscado`}],
 [T('Baratas'),'Carapaça Impenetrável',{pm:3,txt:()=>'reduz este dano mundano em 10 (1/rodada)'}],
 [T('Bichos-folha'),'Disfarce Natural',{pm:2,txt:()=>'camuflagem leve em floresta até o fim da cena'}],
 [T('Bichos-folha'),'Regeneração',{pm:f=>1+reg(f),cura:f=>5+5*reg(f),txt:f=>`recupera ${5+5*reg(f)} PV (1/rodada)`}],
 [T('Pernilongos'),'Visão Acelerada',{pm:2,ef:(f,D)=>[['sk:acro',D.atr.sab],['sk:refl',D.atr.sab]],txt:()=>'Sabedoria neste teste de Acrobacia ou Reflexos (desligue depois)'}],
 ['Alratann','Criatura Fúngica',{pm:3,txt:()=>'esporos até o fim da cena: quem atacar corpo a corpo perde 1d6 PV'}],
 ['Gatamigo','Amigo de Expedição',{pm:1,txt:()=>'teste para Ajudar o próximo ataque de um aliado adjacente'}],
 ['Mumificado','Corpo Seco',{pm:2,txt:()=>'assusta os escolhidos em alcance curto, ação livre (1/cena)'}],
 ['Subjugado','Rejeição de Julianos',{pm:2,txt:f=>`após resistir a efeito mental: ${1+pat(f)}d6 psíquico na origem`}],
 [A,'Origem: Mutante',{pm:1,txt:()=>'ataque extra com a arma natural (1/rodada)'}],
 [A,'Enxerto: Aceleração Celular',{pm:f=>acel(f),cura:f=>Array.from({length:acel(f)},()=>dR(10)).reduce((a,b)=>a+b,0),txt:f=>'cura rolada e somada aos PV (1/rodada)'}],
 [A,'Enxerto: Adaptação Genética',{pm:1,txt:()=>'RD 5/mágico contra este tipo de dano até seu próximo turno (máx. 10)'}],
 [A,'Enxerto: Apêndice Hábil',{pm:1,txt:()=>'ataque extra com o apêndice (1/rodada)'}],
 [A,'Enxerto: Asas',{pm:1,txt:()=>'voo (base +3m) por 1 rodada, vulnerável'}],
 [A,'Enxerto: Resíduos Alquímicos',{pm:2,txt:f=>`alvo perde ${achar(f,A,'Origem: Mutante')?'2d12':'1d12'} PV por veneno (1/rodada)`}],
 [S,'Dom do Fim: Apêndices Macabros',{pm:2,txt:()=>'apêndices viram armas naturais apenas para agarrar'}],
 [S,'Dom do Fim: Caminhar pelo Fim',{pm:2,txt:()=>'teleporte em alcance curto (movimento)'}],
 [S,'Dom do Fim: Conhecimento Retido',{pm:3,txt:f=>`some 1${['d4','d6','d8','d10'][pat(f)-1]} ao teste (role à parte)`}],
 [S,'Dom do Fim: Olhos Internos',{pm:5,txt:()=>'Visão Mística com visão no escuro e ver o invisível'}],
 [V,'Natureza: Energética',{pm:2,txt:()=>'habilidades mágicas custam −1 PM até o fim da cena (desconte à mão)'}],
 [V,'Presente: Abençoar Devoto',{pm:3,txt:()=>'bênção até o fim da cena (veja as opções no poder)'}],
 [V,'Presente: Apóstata',{pm:3,ef:()=>[['sk:inti',5],['per',1]],txt:()=>'+2 de dano contra devotos e criaturas divinas à parte'}],
 [V,'Presente: Asa de Cristal',{pm:1,txt:()=>'voo (base +6m) por 1 rodada'}],
 [V,'Presente: Plantar Descrença',{pm:2,txt:(f,D)=>`Vontade CD ${cd(f,D,'sab')} ou perde poderes concedidos`}],
 [V,'Presente: Erudição Mental',{pm:2,txt:(f,D)=>`some ${D.atr.sab} (Sab) neste teste de perícia de Int ou Car`}],
 ['Volün','Dom da Alma: Corpo Etéreo',{pm:2,txt:()=>'forma incorpórea, sustentada'}],
 ['Volün','Dom da Alma: Influenciar Movimentos',{pm:3,txt:()=>'portador ganha um ataque com seu valor de Luta (1/rodada)'}],
 ['Volün','Dom Esotérico: Ampliação Arcana',{pm:2,txt:()=>'+1 (ou +1 dado) em um efeito da magia (1/rodada)'}],
 ['Volün','Dom Esotérico: Influenciar a Mente',{pm:5,txt:()=>'portador lança magia como ação livre (1/rodada)'}],
 [G,M+'Desligar a Mente',{pm:5,txt:()=>'imune a medo e mental até o fim da cena; não lança nem sustenta magias'}],
 [G,M+'Iaikiri',{pm:2,txt:()=>'ataque livre ao sacar a arma acoplada'}],
 [G,M+'Membros Aprimorados',{pm:2,txt:(f,D)=>`some +${D.meio} neste teste de Força, Atletismo ou manobra`}],
 [G,M+'Nulificar',{pm:5,txt:()=>'se passar no teste de resistência, evita o efeito (1/rodada)'}],
 [G,M+'Reflexão Elemental',{pm:1,txt:(f,D)=>`explosão 3m, metade do dano sofrido; Reflexos CD ${cd(f,D,'con')} reduz à metade`}],
 ['Sósia','Você Sou Eu',{pm:5,txt:()=>'use a Defesa ou resistência do aliado (1/rodada)'}]];
const acel=f=>Math.max(1,Math.min(num(f.mrAcel)||1,num(derive(f).atr.con)));
const maxExtra=f=>Math.floor((nivel(f)-1)/4),extra=f=>Math.min(num(f.mrEsp),maxExtra(f)),reg=f=>Math.min(num(f.mrReg),maxExtra(f));
const chave=(s,n,a)=>'mr|'+s+'|'+n+(a&&a.rot?'|'+a.rot:''),val=(x,...a)=>typeof x=='function'?x(...a):x;
const custo=(f,s,n,a)=>a.aventura&&!((f.mrUsos||{})[n])?0:val(a.pm,f);
const ligado=(f,k)=>(f.ef||[]).some(e=>e.pex==k&&e.on);
function usar(f,i){const [s,n,a]=ACOES[i];if(!achar(f,s,n))return;const k=chave(s,n,a);
 if(a.ef&&ligado(f,k)){f.ef=f.ef.filter(e=>e.pex!=k);save();return renderFichas()}
 if(a.cura&&s==A&&num(derive(f).atr.con)<1)return toast('Requer Constituição 1 ou maior');
 if(a.req){const m=a.req(f);if(m)return toast(m)}
 const usos=f.mrUsos||(f.mrUsos={});if(a.aventura&&(usos[n]||0)>=pat(f))return toast('Limite de usos na aventura atingido');
 const pm=custo(f,s,n,a);if((pm||a.pv)&&mcCusto(f,{n,cpm:pm,cpv:a.pv})===false)return;
 const D=derive(f);if(a.aventura)usos[n]=(usos[n]||0)+1;
 let rec='';if(a.cura){const q=a.cura(f);rec=` · +${q} PV`;f.pv.v=Math.min(D.pvMax,num(f.pv.v)+q)}
 if(a.ef){f.ef=f.ef||[];for(const [alvo,v] of a.ef(f,D))f.ef.push({n,alvo,v,on:true,cena:true,pex:k})}
 if(a.ganho)rec+=a.ganho(f);logRoll(n,pm+' PM',a.txt(f,D)+rec,'usado');save();renderFichas()}
function html(f){const B=ACOES.map(([s,n,a],i)=>{if(!achar(f,s,n))return '';const on=a.ef&&ligado(f,chave(s,n,a));
  return `<button type="button" class="mini${on?' on':''}" data-mr="${i}">${on?'✓ ':''}${esc(n)}${a.rot?': '+esc(a.rot):''}${a.rot?'':` (${custo(f,s,n,a)} PM)`}${a.aventura?` · ${(f.mrUsos||{})[n]||0}/${pat(f)}`:''}</button>`}).join(' ');
 if(!B.trim())return '';
 const sel=achar(f,'Alraune','Espinhos da Rosa')&&maxExtra(f)?` <label>PM extra nos Espinhos <select data-mresp>${Array.from({length:maxExtra(f)+1},(_,i)=>`<option value="${i}"${extra(f)==i?' selected':''}>+${i}</option>`).join('')}</select></label>`:'';
 const mc=achar(f,A,'Enxerto: Aceleração Celular')&&num(derive(f).atr.con)>1?` <label>PM na Aceleração <select data-mracel>${Array.from({length:num(derive(f).atr.con)},(_,i)=>`<option value="${i+1}"${acel(f)==i+1?' selected':''}>${i+1}</option>`).join('')}</select></label>`:'';
 const sr=achar(f,T('Bichos-folha'),'Regeneração')&&maxExtra(f)?` <label>PM extra na Regeneração <select data-mrreg>${Array.from({length:maxExtra(f)+1},(_,i)=>`<option value="${i}"${reg(f)==i?' selected':''}>+${i}</option>`).join('')}</select></label>`:'';
 return `<p class="dica">${B}${sel}${sr}${mc}${Object.keys(f.mrUsos||{}).length?' <button type="button" class="mini" data-mrz>↺ Nova aventura</button>':''}</p>`}
const x0=PEXT.html;PEXT.html=f=>x0(f)+html(f);
const n0=PEXT.naturais;
PEXT.naturais=f=>{const L=[...n0(f)],add=(id,n,dano,tdano,critA)=>L.push({id,n,dano,tdano,critA,critM:2,atq:'luta',datr:'for',alc:'—',nat:true});
 if(achar(f,'Dampíro','Garras'))add('pexvib-mrg','Garras (cada)','1d6','Corte',20);
 if(ligado(f,chave('Dampíro','Forma de Lobo')))add('pexvib-mrl','Mordida (lobo)','1d6','Perfuração',20);
 if(ligado(f,chave('Eirin','Forma Celestial')))add('pexvib-mrc','Arma natural (dragão)','1d10','Corte',19);
 if(achar(f,'Arachne','Patas Armadeiras'))add('pexvib-mrp','Patas','1d10','Perfuração',20);
 if(achar(f,'Oni','Chifres Venenosos'))add('pexvib-mrh','Chifres','1d6','Perfuração',20);
 if(achar(f,T('Abelhas'),'Ferrão'))add('pexvib-mre','Ferrão','1d6','Perfuração',20);
 if(achar(f,T('Libélulas'),'Mordida'))add('pexvib-mrm','Mordida','1d6','Perfuração',20);
 if(achar(f,T('Besouros'),'Grande Chifre'))add('pexvib-mrb','Chifre','1d8','Perfuração',20);
 if(achar(f,T('Louva-Deuses'),'Garras')){add('pexvib-mrv','Garras (louva-deus)','1d6','Corte',20);
  if(achar(f,T('Louva-Deuses'),'Profeta Marcial'))L[L.length-1].bd=Math.max(0,Math.min(num(f.attr.sab.b)+num(f.attr.sab.r)+num(f.attr.sab.t),nivel(f)))}
 if(achar(f,"Pang'rokk",'Folidotrope'))add('pexvib-mrf','Garras (as duas livres)','2d6','Corte',19);
 return L};
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('[data-mrreg]'))return;const f=cur();if(f){f.mrReg=+e.target.value;save();renderFichas()}});
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('[data-mresp]'))return;const f=cur();if(f){f.mrEsp=+e.target.value;save();renderFichas()}});
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('[data-mracel]'))return;const f=cur();if(f){f.mrAcel=+e.target.value;save();renderFichas()}});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-mr],#v-fichas [data-mrz]'),f=b&&cur();if(!f)return;
 if(b.dataset.mr!==undefined)usar(f,+b.dataset.mr);else{delete f.mrUsos;save();renderFichas()}});
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.mratr;if(!id)return;const f=cur(),p=f&&f.pod.find(x=>x.id==id);if(p){p.mrAtr=e.target.value;save();renderFichas()}});
window.MITOSR={ACOES,passivo,achar,nivel,pat,cd,sks,T};
})();
