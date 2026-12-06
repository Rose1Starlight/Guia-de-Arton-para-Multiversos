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
  ['Dracônica','Feérica','Rubra'].map(k=>({de:'Linhagem '+k})));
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
 const conc=deus=>C.pod.filter(p=>p.t==='concedido'&&String(p.s).split(/,\s*/).includes(deus)).map(p=>p.n);
 const PANTEAO='Cultuar o Panteão como um todo: você não recebe nenhum poder concedido, mas sua única obrigação e restrição é não usar armas cortantes ou perfurantes (porque derramam sangue, algo que os frades do Panteão consideram proibido). Sua arma preferida é a maça e você pode canalizar energia positiva ou negativa a sua escolha (uma vez feita, essa escolha não pode ser mudada). Cultuar o Panteão conta como sua devoção.';
 function devocao(cn,hab,deuses,opts){
  opts=opts||{};
  const ops=deuses.map(d=>({n:`Devoção (${cn}): ${d}`,d:`Devoto de ${d} (${hab}). ${opts.dois?'Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um. ':''}Poderes concedidos de ${d} no catálogo: ${conc(d).join(', ')||'—'}.`}));
  if(opts.panteao)ops.push({n:`Devoção (${cn}): Panteão`,d:PANTEAO});
  grupo(cn,{g:cn.toLowerCase()+'-devocao',n:'Devoção',a:hab,q:[[1,1]],nota:'Escolha o deus de quem você é devoto; uma vez feita, a devoção não é trocada.'},ops)}
 if(clsOf('Frade'))devocao('Frade','Devoto Fiel (Frade)',MAIORES,{dois:true,panteao:true});
 devocao('Clérigo','Devoto Fiel (Clérigo)',MAIORES,{dois:true,panteao:true});
 devocao('Druida','Devoto Fiel (Druida)',['Allihanna','Megalokk','Oceano'],{dois:true});
 devocao('Ermitão','Devoto Fiel',['Allihanna','Megalokk','Oceano']);
 /* escolhas que dependem de outra escolha */
 const DANOS=['Ácido','Eletricidade','Fogo','Frio'];
 grupo('Arcanista',{g:'arcanista-dano',n:'Tipo de dano da linhagem',a:'Linhagem Dracônica',q:[[1,1]],rq:['Linhagem Dracônica'],nota:'Escolha um tipo de dano (ácido, eletricidade, fogo ou frio).'},
  DANOS.map(d=>({n:'Linhagem Dracônica: '+d,d:`Tipo de dano da sua linhagem dracônica: ${d.toLowerCase()}. Você recebe redução de dano 5 a esse tipo (herança básica).`})));
 const energia=cn=>grupo(cn,{g:cn.toLowerCase()+'-energia',n:'Energia canalizada',a:'Devoto Fiel',q:[[1,1]],rq:[`Devoção (${cn}): Panteão`],nota:'Quem cultua o Panteão canaliza energia positiva ou negativa; uma vez feita, a escolha não pode ser mudada.'},
  ['Positiva','Negativa'].map(e=>({n:`Energia (${cn}): ${e}`,d:`Devoto do Panteão: você canaliza energia ${e.toLowerCase()}. Uma vez feita, essa escolha não pode ser mudada.`})));
 if(clsOf('Frade'))energia('Frade');
 energia('Clérigo');
})();
