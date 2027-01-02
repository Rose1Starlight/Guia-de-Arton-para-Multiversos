/* Automação das classes variantes do Mitos de Arton, lotes 3 e 4:
   Metaleiro (Car nos PM; a Sinfonia da Destruição e o resto já rodam por bardo.js) e Presa de Sangue (roda por barbaro.js),
   General, Maquinista, Piloto (treinador e inventor), Ocultista (frade), Punho Divino (cultivador) e Ninja (ladino).
   Usa o motor de mitos-racas.js (passivos, botões e contadores). O nível de cada uma é o da própria variante (paNivel);
   sem a classe na ficha, vale o nível total. As cargas de chi do Punho Divino ficam em f.mqC.chi, como as do Cultivador.
   Ordem de execução de um botão: cobra PM → efeitos → ganho() → txt(). Por isso contadores que o txt() lê já estão atualizados. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR;
const ME='Metaleiro',GE='General',MQ='Maquinista',PL='Piloto',OC='Ocultista',PD='Punho Divino',NJ='Ninja';
const D_=f=>derive(f),at=(f,k)=>num(D_(f).atr[k]);
const tem=(f,s,n)=>!!achar(f,s,n);
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lem=(s,n,txt)=>uso(s,n,0,txt,{rot:'lembrete'});
const lig=(s,n,rot,ef,txt,o)=>uso(s,n,0,txt,{rot,ef,...o});
const C=(f,k,ini)=>{f.mqC=f.mqC||{};return f.mqC[k]===undefined?ini:Math.max(0,num(f.mqC[k]))};
const setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};
const lim=(v,m)=>Math.max(0,Math.min(v,m));
const escudo=f=>(f.inv||[]).some(i=>i.eq&&i.tipo=='escudo');
const FACE=[4,6,8,10,12];
Object.assign(PA_ROT,{pm:'PM',pv:'PV',def:'Defesa'});

/* =============================== METALEIRO =============================== */
/* “Magias: como o bardo básico”: o bardo soma Carisma nos PM; a variante não somava */
passivo(ME,'Magias',(f,atr)=>({pm:atr.car}));

/* =============================== GENERAL =============================== */
const ng=f=>paNivel(f,'general');
lem(GE,'Braço Direito','parceiro especial (melhor amigo); se ele morrer, você fica atordoado por 1d4 rodadas; contratar outro leva um tempo entre aventuras');
lem(GE,'Discurso Motivador',f=>`já roda pela janela de rolagem (3 PM; +1 em perícias e +2 no dano; +2 PM por +1/+2 a cada seis níveis a partir do 3º): no nível ${ng(f)} até +${1+Math.floor(Math.max(0,ng(f)-3)/6)} e +${2*(1+Math.floor(Math.max(0,ng(f)-3)/6))}`);
uso(GE,'Tutor de Tropas',3,'uma vez por rodada: você recebe uma ação padrão apenas para comandar o Pelotão de Infantaria Mestre (conta como um único melhor amigo)',{rot:'comandar o pelotão (3 PM)',req:f=>!tem(f,GE,'Tropas Numerosas')&&'Requer Tropas Numerosas'});
lem(GE,'Tutoria Intensiva',f=>`braço direito: +${4*ng(f)} PV (+4 por nível), um traço${ng(f)>=11?' a mais (poderes gerais podem ser traços)':''} e um item vestido adicional${ng(f)>=17?'; limite de carga 20 espaços':''}`);
uso(GE,'Estratégias de Comando',3,'ação completa, encerra o turno: até o início do seu próximo turno, quando um aliado em alcance curto usar Agredir contra um inimigo, você paga 2 PM para um melhor amigo ir até o inimigo e atacá-lo também',{rot:'preparar (3 PM)'});
uso(GE,'Estratégias de Comando',2,'um melhor amigo se desloca até o inimigo atacado pelo aliado e ataca também (se conseguir)',{rot:'aliado agrediu: amigo ataca (2 PM)'});
uso(GE,'Mestre da Guerra',0,f=>{const t=dR(20)+num(D_(f).sk.guer.tot),r=Math.floor(Math.max(0,t)/10);return `Guerra ${t}: o Discurso Motivador desta ativação custa −${r} PM (cumulativo, mínimo 0). Direcionar vale em aliados no alcance, 1×/rodada por aliado`},{rot:'Discurso: teste de Guerra'});

/* =============================== MAQUINISTA =============================== */
const nm=f=>paNivel(f,'maquinista');
const asRob=f=>tem(f,MQ,'Ás da Robótica');
const circM=f=>nm(f)>=18&&asRob(f)?4:nm(f)>=12?3:nm(f)>=6?2:1;
lem(MQ,'Maquinários',f=>`simulam magias de até ${circM(f)}º círculo (chave Int); cada um ocupa 1 espaço, no máximo ${Math.max(2,at(f,'int'))}; fabricar: ${nm(f)>=20?'1 dia':'1 semana'} e T$ ${asRob(f)?50:100} × PM da magia; lançar exige empunhar e gastar PM`);
lem(MQ,'Meu Amigo Robô','Autômato que evolui com seu nível de treinador; é um melhor amigo construto');
uso(MQ,'Código-Fonte',2,'1/rodada, ao usar um maquinário que tenha seu melhor amigo como alvo: a execução da magia cai um passo',{rot:'reduzir execução (2 PM)'});
lem(MQ,'Ás da Robótica',f=>`fabricar maquinários custa metade; melhor amigo: +${4*nm(f)} PV (+4 por nível) e ${nm(f)>=12?'dois truques e RD 10':'um truque'}${nm(f)>=18?'; maquinários de 4º círculo':''}`);
lem(MQ,'Servos a Vapor',f=>`grupo de construtos com as estatísticas de um capanga ${nm(f)>=11?'mestre':'veterano'} à sua escolha (decidido ao posicioná-los)`);
uso(MQ,'Aceleração Mecânica',3,'ação completa, 1×/rodada: usa dois maquinários (um em cada mão, magias diferentes de execução completa ou menor) como parte da mesma ação',{rot:'dois maquinários (3 PM)',req:f=>nm(f)<10&&'Requer o 10º nível de Maquinista'});
uso(MQ,'Automatron',5,'ao usar um maquinário com ação padrão ou maior: recebe uma ação padrão extra para usar com o melhor amigo',{rot:'ação extra do amigo (5 PM)',req:f=>nm(f)<20&&'Requer o 20º nível de Maquinista'});

/* =============================== PILOTO =============================== */
const np=f=>paNivel(f,'piloto');
lem(PL,'Corin','veículo especial (veja o quadro do livro); você começa com instrumentos de engenhoqueiro aprimorado');
lem(PL,'Automação','o corin age como um autômato de um tipo à sua escolha quando ninguém o pilota, e conta como Autômato para poderes de inventor');
lem(PL,'Robô Superior',f=>{const q=np(f)>=9?4:np(f)>=7?3:np(f)>=5?2:np(f)>=3?1:0;return `o corin tem ${q} melhoria(s) no chassi (até T$ 2.000 cada; 1 no 3º nível e mais uma no 5º, 7º e 9º)`});
lem(PL,'Gigante de Aço','corin desarmado causa 1d8 (letal ou não letal); os punhos podem ser melhorados como armas corpo a corpo');
lem(PL,'Mashin','o corin dá os benefícios de um segundo tipo de parceiro (de Autômato, destruidor ou médico), pela progressão de nível de um autômato');
lem(PL,'Golem Magibélico',f=>`o corin é item mágico com ${np(f)>=17?3:np(f)>=15?2:1} encanto(s) (13º, 15º e 17º nível), no chassi ou nos punhos`);
lem(PL,'Kishin','20º nível: você comanda o corin sem pilotá-lo (gasta ações para ele agir e ele usa a sua Pilotagem); vira artefato: a 0 PV fica inerte 1d4 rodadas e volta com 1 PV');

/* =============================== OCULTISTA =============================== */
const no=f=>paNivel(f,'ocultista');
const dTal=f=>{const n=no(f);return FACE[n<6?0:Math.min(4,1+Math.floor((n-6)/4))]};
const devocao=f=>{const p=(f.pod||[]).find(x=>x.s==OC&&x.on!==false&&/^Devoção \(Ocultista\): /.test(x.n||''));return p?p.n.replace(/^Devoção \(Ocultista\): /,''):null};
passivo(OC,'Magias',(f,atr)=>({pm:atr.sab}));
const dado=f=>{const d=dTal(f),a=dR(d),b=tem(f,OC,'Acordo Final')?dR(d):0;return {d,r:b?Math.max(a,b):a,txt:b?` (rolou ${a} e ${b}, fica o melhor)`:''}};
uso(OC,'Talismã Sagrado',0,f=>{const x=dado(f);return `talismã vestido ou empunhado, 1×/rodada: +1d${x.d} em um teste de perícia = +${x.r}${x.txt}`},{rot:'rolar o dado (1/rodada)'});
uso(OC,'Livro das Sombras',0,'ação padrão: um livro surge em suas mãos pelo talismã e fica até o fim da cena',{rot:'invocar o livro (ação padrão)',req:f=>no(f)<5&&'Requer o 5º nível de Ocultista'});
uso(OC,'Livro das Sombras',0,f=>{const x=dado(f);return `magia lançada pelo livro, 1×/rodada: some o dado de auxílio (d${x.d}) ao efeito ou à CD = +${x.r}${x.txt}`},{rot:'dado na magia do livro'});
lem(OC,'Devoto Fiel',f=>{const d=devocao(f);return d?(d=='Panteão'?'devoto do Panteão: sem poder concedido; não usa armas cortantes nem perfurantes; arma preferida: maça; canaliza energia à sua escolha':`devoto de ${d}: dois poderes concedidos (em vez de um); siga as obrigações e restrições brandas; a devoção não muda`):'escolha a devoção (Devoção (Ocultista)): não pode ser deus menor nem trocar depois'});
lem(OC,'Familiar Acorrentado',f=>`familiar que representa o seu deus (2º nível)${no(f)>=5?'; Familiar Aprimorado no 5º nível':''}; o tipo fica a critério do mestre`);
lem(OC,'Acordo Final','20º nível: sem obrigações e restrições (mantém os poderes concedidos); rola dois dados de auxílio e escolhe o melhor; com o Livro das Sombras empunhado, usa o efeito dele em qualquer habilidade de frade');

/* =============================== PUNHO DIVINO =============================== */
const npd=f=>paNivel(f,'punho divino');
const chi=f=>C(f,'chi',0);
passivo(PD,'Magias',(f,atr)=>({pm:atr.sab}));
passivo(PD,'Corpo Refinado',(f,atr)=>{const n=npd(f);return n>=4?{pv:atr.sab+n,...(paArm(f)||escudo(f)?{}:{def:lim(atr.sab,n)})}:{}});
uso(PD,'Cultivação',0,f=>{const g=lim(at(f,'sab'),2*npd(f));return `meditar ao descansar: ${g} carga(s) de chi (Sab até o dobro do nível)`},{rot:'meditar (zera e recarrega o chi)',ganho:f=>{const g=lim(at(f,'sab'),2*npd(f));setc(f,'chi',g);return ` · chi ${g}`}});
uso(PD,'Reino dos Picos Dourados',0,'ataque desarmado sob a Técnica de Cultivo em cone de 6m: um único teste contra a Defesa de cada criatura escolhida; o dano desarmado sobe +2 por alvo acertado',
 {rot:'cone de 6m (2 chi)',req:f=>(npd(f)<14&&'Requer o 14º nível de Punho Divino')||(chi(f)<2&&'Precisa de 2 cargas de chi'),ganho:f=>{setc(f,'chi',chi(f)-2);return ` · −2 chi (restam ${chi(f)})`}});
uso(PD,'Destruição de Shiva',15,'ação completa, sustentado: ataques desarmados com +2 na margem de ameaça, +1 no multiplicador e ignorando até 10 de redução de dano',
 {rot:'aspecto de destruição (15 PM + 6 chi)',ef:()=>[['crit',2],['critm',1]],req:f=>(npd(f)<18&&'Requer o 18º nível de Punho Divino')||(chi(f)<6&&'Precisa de 6 cargas de chi'),ganho:f=>{setc(f,'chi',chi(f)-6);return ` · −6 chi (restam ${chi(f)})`}});
uso(PD,'Hanuman',0,'início da cena de combate: recebe 1d10 cargas de chi. Dano desarmado +2 passos; três magias de transmutação que conheça viram magias simuladas',
 {rot:'início do combate: +1d10 chi',ganho:f=>{const r=dR(10);setc(f,'chi',chi(f)+r);return ` · +${r} chi (${chi(f)})`}});

/* =============================== NINJA =============================== */
const nn=f=>paNivel(f,'ninja');
const nin=f=>tem(f,NJ,'Shunin: Ninjutsu'),tai=f=>tem(f,NJ,'Shunin: Taijutsu');
const furt=f=>`${Math.ceil(nn(f)/2)}d${nin(f)?4:6}`;
passivo(NJ,'Shunin: Ninjutsu',(f,atr)=>({pm:atr.int}));
lem(NJ,'Ataque Furtivo',f=>`${furt(f)} (1 dado a cada dois níveis${nin(f)?'; Ninjutsu: dado de d4 em vez de d6':''}); já vale no VTT para o Ninja`);
lig(NJ,'Bukijutsu','arma leve ou ágil empunhada',f=>[['passo',nn(f)>=20?2:1]],f=>`proficiência com shuriken; dano ${tai(f)?'de armas corpo a corpo ágeis e do desarmado':'de arma corpo a corpo leve'} +${nn(f)>=20?2:1} passo(s)`);
lem(NJ,'Doujutsu','visão no escuro; nunca fica surpreendido e não pode ser flanqueado (perde tudo se ficar ofuscado ou cego)');
uso(NJ,'Substituição',3,f=>{const k=C(f,'subst',1)-1,cd=20+5*k,t=dR(20)+num(D_(f).sk.refl.tot);return `Reflexos ${t} (CD ${cd}${k?`, ${k} uso(s) anterior(es) na cena`:''}): ${t>=cd?'passou — surge em espaço livre a até 3m e um objeto sofre o dano no seu lugar':'falhou — sofre o dano normalmente'}`},
 {rot:'trocar de lugar ao sofrer dano (3 PM)',req:f=>nn(f)<14&&'Requer o 14º nível de Ninja',ganho:f=>{setc(f,'subst',C(f,'subst',0)+1);return ''}});
uso(NJ,'Substituição',0,'CD volta a 20',{rot:'nova cena',ganho:f=>{setc(f,'subst',0);return ''}});
uso(NJ,'Shunin: Taijutsu',2,f=>{const n=nn(f),s=(n>=7)+(n>=14)+(n>=20);return `uma vez por rodada, com arma leve ou ágil: ataque desarmado extra (dano desarmado 1d6 → ${['1d6','1d8','1d10','1d12'][s]} neste nível, letal ou não letal)`},{rot:'ataque desarmado extra (2 PM)'});
lem(NJ,'Verdadeira Arte Ninja',f=>`Bukijutsu passa a subir dois passos; imunidade a condições de sentidos; ${nin(f)?'Ninjutsu: duas magias de 4º círculo':tai(f)?'Taijutsu: dano desarmado +1 passo':'escolha Ninjutsu ou Taijutsu no Shunin'}`);
})();
