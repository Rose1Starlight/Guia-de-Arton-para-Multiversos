/* =====================================================================
   ESCOLHAS DE CLASSE — classes do catálogo base (Tormenta20 / Heróis de Arton)
   Carregado depois de catalogo.js. Para cada habilidade que pede uma escolha:
   · transforma as alternativas em itens  t:'escolha'  (g = id do grupo)  — antes elas entravam
     TODAS juntas na ficha (ex.: Arcanista recebia Mago + Bruxo + Feiticeiro);
   · registra na classe  ch:[{g,n,a,q:[[nível,total]],nota,op:[nomes]}]  (lido por fichas/escolhas.js).
   Itens com  na:true  continuam no catálogo, mas não são adicionados automaticamente.
   ===================================================================== */
(function(){
 if(typeof CATALOGO==='undefined')return;
 const C=CATALOGO,FONTE='Guia de Arton';
 const clsOf=n=>C.cls.find(c=>c.n===n);
 const hab=(s,n)=>C.pod.find(p=>p.s===s&&p.n===n&&p.t!=='escolha');
 /* registra o grupo na classe; opções = [{n,d,f?,de?:habilidade existente}] */
 function grupo(cn,def,ops){
  const c=clsOf(cn);if(!c||(c.ch||[]).some(x=>x.g===def.g))return;
  const nomes=[];
  ops.forEach(o=>{
   const ex=o.de&&hab(cn,o.de);
   if(ex){ex.t='escolha';ex.g=def.g;nomes.push(ex.n);return}
   if(C.pod.some(p=>p.t==='escolha'&&p.s===cn&&p.g===def.g&&p.n===o.n)){nomes.push(o.n);return}
   C.pod.push({n:o.n,t:'escolha',s:cn,g:def.g,e:'',c:0,d:o.d,f:o.f||FONTE});nomes.push(o.n)});
  (c.ch=c.ch||[]).push({...def,op:nomes})}
 /* "• Nome: texto • Nome: texto" → [[nome,texto]] */
 const bullets=d=>String(d).split('•').slice(1).map(s=>{s=s.trim();const i=s.indexOf(':');return [s.slice(0,i).trim(),s.slice(i+1).trim()]});
 const dd=(cn,n)=>{const p=hab(cn,n);return p?p.d:''};
 const ESC=['Abjuração','Adivinhação','Convocação','Encantamento','Evocação','Ilusão','Necromancia','Transmutação'];

 /* Arcanista */
 grupo('Arcanista',{g:'arcanista-caminho',n:'Caminho do Arcanista',a:'Caminho do Arcanista',q:[[1,1]],nota:'Escolha permanente: bruxo, feiticeiro ou mago.'},
  ['Bruxo','Feiticeiro','Mago'].map(k=>({de:'Caminho do Arcanista: '+k})));
 grupo('Arcanista',{g:'arcanista-linhagem',n:'Linhagem (feiticeiro)',a:'Caminho do Arcanista: Feiticeiro',q:[[1,1]],rq:['Caminho do Arcanista: Feiticeiro'],nota:'Só para o caminho do feiticeiro. O texto da linhagem traz as heranças básica, aprimorada e superior.'},
  ['Dracônica','Feérica','Rubra'].map(k=>({de:'Linhagem '+k})).concat({n:'Linhagem Abençoada',f:'DdA p. 33',d:'• Básica: escolha um deus maior (não pode ser mudado). Você aprende uma magia divina de 1º círculo e pode aprender magias divinas de 1º círculo como magias de feiticeiro. No 2º nível, recebe um poder concedido do deus escolhido, aprovado pelo mestre, sem precisar ser devoto (mas pode ser devoto desse ou de outro deus). • Aprimorada: suas magias divinas de círculo igual ou menor que sua Sabedoria custam –1 PM e você pode aprender magias divinas de 2º e 3º círculos como magias de feiticeiro. • Superior: você recebe +1 em Sabedoria e aprende uma magia divina de cada círculo a que tenha acesso, limitado por sua Sabedoria; a cada dia, após descansar, pode trocá-las por outras dos mesmos círculos. Pode aprender magias divinas de 4º e 5º círculos como magias de feiticeiro. • Feiticeiros abençoados sempre podem ser devotos do deus da linhagem.'}));
 ['Dracônica','Feérica','Rubra'].forEach(k=>['Básica','Aprimorada','Superior'].forEach(t=>{const p=hab('Arcanista',`Linhagem ${k} ${t}`);if(p)p.na=true}));
 /* Paladino */
 grupo('Paladino',{g:'paladino-bencao',n:'Bênção da Justiça',a:'Bênção da Justiça',q:[[5,1]],nota:'Escolha permanente no 5º nível.'},
  [{de:'Bênção da Justiça: Égide Sagrada'},{de:'Bênção da Justiça: Montaria Sagrada'}]);
 /* Treinador */
 grupo('Treinador',{g:'treinador-treino',n:'Treino Especializado',a:'Treino Especializado',q:[[5,1]],nota:'Escolha feita no 5º nível.'},
  ['Conquistar pelos Números','Treino Intensivo'].map(n=>{const p=C.pod.find(x=>x.t==='classe'&&x.s==='Treinador'&&x.n===n);return {n,d:p?p.d:'Veja o poder de classe '+n+'.',f:p&&p.f}}));
 /* Duelista */
 grupo('Duelista',{g:'duelista-escola',n:'Escola de Duelo',a:'Escola de Duelo',q:[[2,1]],nota:'Escolha permanente no 2º nível.'},
  bullets(dd('Duelista','Escola de Duelo')).map(([n,d])=>({n,d})));
 /* Vassalo */
 grupo('Vassalo',{g:'vassalo-caminho',n:'Caminho do Lorde',a:'Lorde',q:[[9,1]],nota:'Escolha feita no 9º nível; define os bônus de Visconde, Marquês e Rei Mercenário.'},
  bullets(dd('Vassalo','Lorde')).map(([n,d])=>({n,d})));
 /* Bardo e Druida: três escolas de magia */
 [['Bardo','arcanas'],['Druida','divinas']].forEach(([cn,tipo])=>grupo(cn,{g:cn.toLowerCase()+'-escolas',n:'Escolas de magia',a:`Magias (${cn})`,q:[[1,3]],nota:'Escolha três escolas; depois de feita, não pode ser mudada.'},
  ESC.map(e=>({n:`Escola de magia (${cn}): ${e}`,d:`Escola escolhida em Magias (${cn}). Você pode lançar magias ${tipo} de 1º círculo da escola de ${e} (2º círculo no 6º nível, 3º no 10º e 4º no 14º). Escolha permanente.`}))));
 /* Caçador e Ermitão: terrenos */
 const terr=['Aquático','Ártico','Colina','Deserto','Floresta','Montanha','Pântano','Planície','Subterrâneo','Urbano'];
 grupo('Caçador',{g:'cacador-terreno',n:'Terreno do Explorador',a:'Explorador',q:[[3,1],[7,2],[11,3],[15,4],[19,5]],mn:{'Terreno favorito: Área de Tormenta':11},nota:'Um terreno no 3º nível e outro a cada quatro níveis (ou aumente em +2 um terreno já escolhido). Área de Tormenta só a partir do 11º nível.'},
  terr.concat(['Área de Tormenta']).map(t=>({n:'Terreno favorito: '+t,d:`Terreno do Explorador: ${t}. Quando estiver nesse tipo de terreno, você soma sua Sabedoria (mínimo +1) na Defesa e nos testes de Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência.`})));
 grupo('Ermitão',{g:'ermitao-terreno',n:'Terreno associado',a:'Terreno Associado',q:[[3,1],[7,2],[11,3],[15,4],[19,5]],nota:'Um terreno ao receber o sítio sagrado (3º nível) e outro no 7º e a cada quatro níveis (ou aumente em +2 um já escolhido).'},
  terr.filter(t=>t!=='Urbano').map(t=>({n:'Terreno associado: '+t,d:`Terreno associado ao sítio sagrado: ${t}. Sempre que estiver em um terreno desse tipo, você soma sua Sabedoria (mínimo +1) em Furtividade, Percepção, Misticismo, Religião e Sobrevivência.`})));
 /* Devoção (Devoto Fiel): deus maior — ou o Panteão, para frade e ocultista */
 const MAIORES=['Aharadak','Allihanna','Arsenal','Azgher','Hyninn','Kallyadranoch','Khalmyr','Lena','Lin-Wu','Marah','Megalokk','Nimb','Oceano','Sszzaas','Tanna-Toh','Tenebra','Thwor','Thyatis','Valkaria','Wynna'];
 /* todas as divindades de Arton: maiores + menores (lista de deuses-menores.js, que carrega antes deste arquivo) */
 const _DL=window.DEUSES_LISTA||{maiores:[],menores:[]};
 const TODOS=MAIORES.concat((_DL.menores||[]).filter(d=>!MAIORES.includes(d)));
 const conc=deus=>C.pod.filter(p=>p.t==='concedido'&&String(p.s).split(/,\s*/).includes(deus)).map(p=>p.n);
 const PANTEAO='Cultuar o Panteão como um todo: você não recebe nenhum poder concedido, mas sua única obrigação e restrição é não usar armas cortantes ou perfurantes (porque derramam sangue, algo que os frades do Panteão consideram proibido). Sua arma preferida é a maça e você pode canalizar energia positiva ou negativa a sua escolha (uma vez feita, essa escolha não pode ser mudada). Cultuar o Panteão conta como sua devoção.';
 const DRUIDICOS=["Allihanna", "Megalokk", "Oceano", "Tenebra", "Akok", "Altair", "Anilatir", "Apis", "Beluhga", "Benthos", "Caerdellach", "Drumak", "Escamandra", "Gratissa", "Hippion", "Inghlblhpholstgt", "Kurur Lianth", "Lupan", "Luvithy", "Marina", "Nerelim", "Piscigeros", "Sartan", "Sunnary", "Tamagrah", "Teldiskan", "Tukala", "Ur", "Zadbblein"];
 function devocao(cn,hab,deuses,opts){
  opts=opts||{};
  const ops=deuses.map(d=>({n:`Devoção (${cn}): ${d}`,d:`Devoto de ${d} (${hab}). ${opts.dois?'Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um. ':''}Poderes concedidos de ${d} no catálogo: ${conc(d).join(', ')||'—'}.`}));
  if(opts.panteao)ops.push({n:`Devoção (${cn}): Panteão`,d:PANTEAO});
  grupo(cn,{g:cn.toLowerCase()+'-devocao',n:'Devoção',a:hab,q:[[1,1]],nota:'Escolha o deus de quem você é devoto; uma vez feita, a devoção não é trocada.'},ops)}
 if(clsOf('Frade'))devocao('Frade','Devoto Fiel (Frade)',TODOS,{dois:true,panteao:true});
 devocao('Clérigo','Devoto Fiel (Clérigo)',TODOS,{dois:true,panteao:true});
 devocao('Druida','Devoto Fiel (Druida)',DRUIDICOS,{dois:true});
 devocao('Ermitão','Devoto Fiel',DRUIDICOS);
 /* escolhas que dependem de outra escolha */
 const DANOS=['Ácido','Eletricidade','Fogo','Frio'];
 grupo('Arcanista',{g:'arcanista-dano',n:'Tipo de dano da linhagem',a:'Linhagem Dracônica',q:[[1,1]],rq:['Linhagem Dracônica'],nota:'Escolha um tipo de dano (ácido, eletricidade, fogo ou frio).'},
  DANOS.map(d=>({n:'Linhagem Dracônica: '+d,d:`Tipo de dano da sua linhagem dracônica: ${d.toLowerCase()}. Você recebe redução de dano 5 a esse tipo (herança básica).`})));
 grupo('Arcanista',{g:'arcanista-deus',n:'Deus da linhagem abençoada',a:'Linhagem Abençoada',q:[[1,1]],rq:['Linhagem Abençoada'],nota:'Escolha um deus maior; não pode ser mudado.'},
  MAIORES.map(d=>({n:'Linhagem Abençoada: '+d,f:'DdA p. 33',d:`Deus da sua linhagem abençoada: ${d}. No 2º nível, escolha com o mestre um poder concedido dele: ${conc(d).join(', ')||'—'}.`})));
 const energia=cn=>grupo(cn,{g:cn.toLowerCase()+'-energia',n:'Energia canalizada',a:'Devoto Fiel',q:[[1,1]],rq:[`Devoção (${cn}): Panteão`],nota:'Quem cultua o Panteão canaliza energia positiva ou negativa; uma vez feita, a escolha não pode ser mudada.'},
  ['Positiva','Negativa'].map(e=>({n:`Energia (${cn}): ${e}`,d:`Devoto do Panteão: você canaliza energia ${e.toLowerCase()}. Uma vez feita, essa escolha não pode ser mudada.`})));
 if(clsOf('Frade'))energia('Frade');
 energia('Clérigo');
})();

/* =====================================================================
   RAÇAS — Aggelus e Sulfure escolhem a herança planar (Tormenta20 + Deuses de Arton pp. 36–37)
   Aggelus: Luz Sagrada  | Sulfure: Sombras Profanas  | ambos: uma das 22 Heranças (que as substituem).
   As opções são poderes t:'escolha' compartilhados (grupo suraggel-heranca, sg:true = filtrado pela lista op).
   ===================================================================== */
(function(){
 if(typeof CATALOGO==='undefined')return;
 const C=CATALOGO,G='suraggel-heranca';
 const herancas=C.pod.filter(p=>p.s==='Suraggel'&&/^Herança de /.test(p.n)&&p.t!=='escolha');
 const luz=C.pod.find(p=>p.n==='Luz Sagrada'&&/Aggelus/.test(p.s||'')),som=C.pod.find(p=>p.n==='Sombras Profanas'&&/Sulfure/.test(p.s||''));
 [luz,som,...herancas].forEach(p=>{if(p){p.t='escolha';p.g=G}});
 const nomesH=herancas.map(p=>p.n).sort((a,b)=>a.localeCompare(b,'pt'));
 const def=(raca,base,nota)=>{const r=(C.rac||[]).find(x=>x.n===raca);if(!r||!base||(r.ch||[]).some(x=>x.g===G))return;
  (r.ch=r.ch||[]).push({g:G,sg:true,n:'Herança planar',a:`${base.n} / Herança (Suraggel)`,q:[[1,1]],nota,op:[base.n,...nomesH]})};
 def('Aggelus',luz,'Escolha Luz Sagrada ou uma das Heranças de Deuses de Arton, que a substitui.');
 def('Sulfure',som,'Escolha Sombras Profanas ou uma das Heranças de Deuses de Arton, que a substitui.');
})();

/* =====================================================================
   RAÇA GOLEM — escolhe chassi e fonte de energia (sempre; com ou sem o Mitos de Arton)
   Chassi: Chassi (JdA), Chassi Gracioso (HdA), 8 materiais de Ameaças de Arton p.134 (+ 5 do Mitos, se ligado)
   Fonte:  Fonte Elemental (JdA), Alquímica, Sagrada e a Vapor (Ameaças) (+ 4 do Mitos, se ligado)
   Os nomes do Mitos ficam nas listas op mesmo com o Mitos desligado (só aparecem se existirem no catálogo).
   “Chassi do Golem Desperto”, “Tamanho do Golem” e “Criatura Artificial (Golem)” (Ameaças) ficam opcionais:
   não entram sozinhos (a última repete a Criatura Artificial de JdA) — adicione pelo 📚 Compêndio se usar golens despertos.
   ===================================================================== */
(function(){
 if(typeof CATALOGO==='undefined')return;
 const C=CATALOGO,r=(C.rac||[]).find(x=>x.n==='Golem');if(!r)return;
 const CH=['Chassi','Chassi Gracioso','Chassi de Barro','Chassi de Bronze','Chassi de Carne','Chassi de Espelhos','Chassi de Ferro','Chassi de Gelo Eterno','Chassi de Pedra','Chassi de Sucata','Chassi Arcano','Chassi Extraleve','Chassi de Pano','Chassi Opulento','Chassi Sintético'];
 const FN=['Fonte Elemental','Fonte de Energia Alquímica','Fonte de Energia Sagrada','Fonte de Energia a Vapor','Fonte de Energia Arcana','Fonte de Energia Espiritual','Fonte de Energia Concedida','Fonte de Energia Onírica','Fonte de Energia Psíquica'];
 C.pod.forEach(p=>{if(p.s!=='Golem')return;
  if(p.t==='racial'&&CH.includes(p.n)){p.t='escolha';p.g='golem-chassi'}
  else if(p.t==='racial'&&FN.includes(p.n)){p.t='escolha';p.g='golem-fonte'}
  else if(p.t==='racial'&&['Chassi do Golem Desperto','Tamanho do Golem','Criatura Artificial (Golem)'].includes(p.n))p.o=1});
 if(!(r.ch||[]).some(x=>x.g==='golem-chassi'))(r.ch=r.ch||[]).push(
  {g:'golem-chassi',n:'Chassi',a:'Chassi (Golem)',q:[[1,1]],nota:'Todo golem escolhe um chassi. Alguns chassis restringem a fonte de energia (veja o texto de cada um).',op:CH},
  {g:'golem-fonte',n:'Fonte de energia',a:'Fonte de energia (Golem)',q:[[1,1]],nota:'Todo golem escolhe uma fonte de energia. Na Fonte Elemental, anote o elemento (água, ar, fogo ou terra).',op:FN});
})();
