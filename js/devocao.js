/* Quem pode ser devoto de quem: Deuses de Arton p. 34 ("Outros Devotos"), considerando TODAS as classes (multiclasse).
   · basta a raça OU uma das classes permitir;
   · druida e paladino (e variantes) restringem: o deus precisa estar na lista dessas classes;
   · raças e classes do Mitos de Arton usam a própria lista de devoção;
   · deuses menores seguem a lista do Guia de Deuses Menores;
   · a regra "Devoções Abertas" (geral ou da campanha) libera tudo. */
(function(){
 const k=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)/g,'').replace(/\s+/g,' ').trim();
 const L=s=>s.split(', ');
 /* deus: [raças, classes] · '*' = todas */
 const D={
  aharadak:['*','*'],
  /* A Libertação de Valkaria, pp. 12–14 (Glórienn: apenas elfos, tratado em motivo) */
  glorienn:['elfo',''],
  keenn:['anao, minotauro','barbaro, guerreiro, lutador, nobre'],
  ragnar:['bugbear, goblin, hobgoblin, ogro, orc','barbaro, cacador, guerreiro, ladino'],
  tauron:['anao, elfo, medusa, minotauro','cavaleiro, guerreiro, lutador, paladino'],
  allihanna:['centauro, ceratops, dahllan, duende, eiradaan, elfo, elfo-do-mar, galokk, gnoll, nagah, ogro, orc, pteros, satiro, silfide, tabrachi, velocis, voracis','barbaro, cacador, druida, treinador'],
  arsenal:['anao, bugbear, ceratops, elfo-do-mar, galokk, hobgoblin, kallyanach, kaijin, minotauro, nezumi, ogro, orc, tengu, voracis, yidishan','barbaro, cavaleiro, guerreiro, lutador'],
  azgher:['aggelus, ceratops, qareen','arcanista, barbaro, cacador, cavaleiro, guerreiro, nobre, paladino'],
  hyninn:['duende, elfo-do-mar, gnoll, goblin, harpia, hynne, kappa, nagah, naidora, satiro, silfide','bardo, bucaneiro, ladino, inventor, nobre'],
  kallyadranoch:['elfo, finntroll, kallyanach, kobolds, medusa, nagah, naidora, sulfure','arcanista, cavaleiro, guerreiro, lutador, nobre'],
  khalmyr:['aggelus, anao, kobolds, tengu','cavaleiro, guerreiro, nobre, paladino'],
  lena:['ceratops, dahllan, eiradaan, qareen, kappa, kobolds, pteros, velocis','nobre, paladino'],
  'lin-wu':['anao, kaijin, kappa, mashin, tengu','cavaleiro, guerreiro, nobre, paladino'],
  marah:['aggelus, elfo, gnoll, hynne, qareen, pteros, satiro, velocis','bardo, nobre, paladino'],
  megalokk:['bugbear, centauro, ceratops, elfo-do-mar, finntroll, galokk, gnoll, goblin, harpia, hobgoblin, kallyanach, kobolds, medusa, minotauro, nagah, nezumi, ogro, orc, sulfure, tabrachi, trog, voracis, yidishan','barbaro, cacador, druida, lutador, treinador'],
  nimb:['duende, gnoll, goblin, naidora, orc, qareen, satiro, silfide, tabrachi, yidishan','arcanista, barbaro, bardo, bucaneiro, inventor, ladino, treinador'],
  oceano:['dahllan, elfo-do-mar, hynne, kappa, minotauro, sereia/tritao','barbaro, bucaneiro, cacador, druida, treinador'],
  sszzaas:['finntroll, medusa, nagah, tabrachi','arcanista, bardo, bucaneiro, inventor, ladino, nobre'],
  'tanna-toh':['golem, kliren, mashin, tengu','arcanista, bardo, inventor, nobre, paladino'],
  tenebra:['anao, bugbear, finntroll, gnoll, harpia, hobgoblin, kobolds, medusa, nagah, nezumi, qareen, ogro, orc, osteon, sulfure, tabrachi, trog','arcanista, bardo, druida, ladino, treinador'],
  thwor:['*','*'],
  thyatis:['aggelus, eiradaan','cavaleiro, guerreiro, inventor, lutador, paladino'],
  valkaria:['*','*'],
  wynna:['duende, elfo, eiradaan, golem, kallyanach, mashin, nagah, pteros, qareen, satiro, silfide, tengu','arcanista, bardo, treinador']};
 /* Guia de Deuses Menores: raças e classes de cada um ('*' = quaisquer). Clérigos e frades servem a todos;
    druidas e paladinos só quando citados. */
 const M={
  "a espada-deus":"anao, elfo, minotauro, moreau, barbaro, cacador, cavaleiro, guerreiro",
  "akok":"centauro, dahllan, elfo, gnoll, goblin, kobolds, barbaro, cacador, druida, guerreiro, ladino, lutador, treinador",
  "altair":"anao, minotauro, naidora, trog, barbaro, cacador, druida, guerreiro, lutador",
  "anilatir":"*",
  "apis":"dahllan, hobgoblin, kobolds, silfide, trog, barbaro, cacador, druida",
  "artaphan":"gnoll, goblin, hynne, qareen, silfide, bardo, cavaleiro, nobre, treinador, paladino",
  "ayllana":"qareen, sereia/tritao, arcanista, bardo, bucaneiro",
  "beluhga":"anao, hynne, galokk, golem, kallyanach, minotauro, ogro, barbaro, cacador, druida, guerreiro, paladino",
  "benthos":"elfo-do-mar, kallyanach, sereia/tritao, tabrachi, bucaneiro, cacador, druida, guerreiro, ladino",
  "betsumial":"anao, elfo, hynne, kliren, naidora, barbaro, bucaneiro, cacador, cavaleiro, guerreiro, ladino, paladino",
  "blinar":"goblin, hynne, medusa, osteon, silfide, sulfure, bardo, bucaneiro, ladino, nobre",
  "caerdellach":"aggelus, centauro, dahllan, eiradaan, elfo, meio-elfo, silfide, cavaleiro, druida, treinador, paladino",
  "canastra":"finntroll, gnoll, goblin, harpia, hynne, kliren, kobolds, nezumi, silfide, trog, bardo, cacador, inventor, ladino",
  "canora":"anao, elfo, harpia, hynne, qareen, sereia/tritao, silfide, arcanista, bardo, bucaneiro, nobre, paladino",
  "cette":"elfo, medusa, naidora, cacador, inventor, guerreiro, nobre, paladino",
  "champarr":"anao, elfo, hynne, moreau, satiro, silfide, bardo, bucaneiro, guerreiro, ladino, lutador, nobre",
  "dahriol":"anao, elfo, qareen, arcanista, bardo, cavaleiro, guerreiro, nobre, paladino",
  "drumak":"*",
  "dunsark":"gnoll, goblin, kobolds, lefou, nezumi, orc, osteon, suraggel, trog, barbaro, bucaneiro, cacador, guerreiro, ladino, lutador, nobre",
  "elrophin":"elfo, goblin, medusa, minauro, minotauro, naidora, qareen, suraggel, tabrachi, bardo, bucaneiro, cavaleiro, guerreiro, lutador, nobre",
  "escamandra":"anao, centauro, elfo, golem, medusa, osteon, arcanista, barbaro, cacador, cavaleiro, druida, nobre",
  "esmeralda":"anao, elfo, qareen, silfide, arcanista, bardo, bucaneiro, inventor, ladino, nobre",
  "garanaam":"goblin, kliren, qareen, arcanista, bardo, bucaneiro, inventor, ladino",
  "garth":"anao, goblin, hobgoblin, kliren, meio-orc, minauro, osteon, sulfure, bucaneiro, cacador, inventor, ladino",
  "goharom":"anao, galokk, trog, barbaro, cacador, cavaleiro, guerreiro, inventor",
  "granto":"anao, golem, kliren, qareen, barbaro, cavaleiro, guerreiro, inventor, lutador, nobre",
  "gratissa":"anao, centauro, elfo, hynne, minotauro, qareen, bardo, bucaneiro, cacador, druida, nobre, paladino",
  "hippion":"aggelus, centauro, eiradaan, barbaro, cacador, cavaleiro, druida, guerreiro, nobre, treinador, paladino",
  "hurlaagh":"goblin, hobgoblin, minotauro, orc, barbaro, cacador, cavaleiro, guerreiro",
  "hydora":"elfo, kallyanach, kliren, naidora, qareen, silfide, suraggel, tengu, arcanista, bardo, cacador, cavaleiro, guerreiro, inventor",
  "inghlblhpholstgt":"dahllan, goblin, lefou, sereia/tritao, tabrachi, trog, arcanista, barbaro, cacador, druida, ladino, treinador",
  "irione":"elfo, harpia, medusa, nagah, naidora, sereia/tritao, silfide, suraggel, arcanista, bardo, bucaneiro, ladino, lutador, nobre",
  "jandra":"aggelus, anao, elfo, golem, hynne, minotauro, bardo, cavaleiro, nobre",
  "klangor":"aggelus, anao, cavaleiro, guerreiro, inventor, paladino",
  "kurur lianth":"qareen, suraggel, trog, barbaro, bardo, druida, guerreiro, lutador",
  "laan":"goblin, golem, kliren, lefou, moreau, naidora, bardo, bucaneiro, cacador, guerreiro, paladino",
  "lamashtu":"medusa, minotauro, osteon, sulfure, trog, barbaro, bucaneiro, guerreiro, ladino, lutador, nobre",
  "lupan":"dahllan, elfo, medusa, sereia/tritao, trog, barbaro, cacador, druida, ladino, treinador",
  "luvithy":"dahllan, kobolds, nezumi, orc, osteon, sulfure, trog, arcanista, barbaro, cacador, druida, guerreiro, ladino",
  "marina":"elfo, elfo-do-mar, hynne, kappa, minotauro, qareen, sereia/tritao, arcanista, barbaro, bucaneiro, cacador, druida, ladino",
  "mzzileyn":"finntroll, gnoll, goblin, kallyanach, nagah, tengu, arcanista, bardo, bucaneiro, ladino",
  "nerelim":"elfo, elfo-do-mar, hynne, kappa, minotauro, qareen, sereia/tritao, barbaro, bucaneiro, cacador, druida, treinador",
  "neruite":"aggelus, elfo, qareen, sereia/tritao, silfide, arcanista, bardo, cacador, nobre",
  "deus cristal de urielka":"aggelus, elfo, hynne, qareen, bardo, cacador, cavaleiro, nobre, paladino",
  "deus das cidades":"anao, elfo, goblin, hynne, kliren, minotauro, arcanista, bardo, inventor, ladino, lutador, nobre",
  "deus do medo":"bugbear, lefou, minotauro, medusa, osteon, sulfure, trog, voracis, arcanista, barbaro, bardo, bucaneiro, guerreiro, ladino, lutador",
  "piscigeros":"dahllan, elfo-do-mar, hynne, kappa, minotauro, sereia/tritao, barbaro, bucaneiro, cacador, druida, treinador",
  "rhond":"anao, elfo, golem, minotauro, barbaro, bucaneiro, cacador, cavaleiro, guerreiro, inventor, nobre",
  "sartan":"*",
  "sckhar":"elfo, kallyanach, meio-elfo, arcanista, bardo, cavaleiro, nobre, treinador",
  "sunnary":"aggelus, anao, elfo, hynne, qareen, bardo, druida, nobre, paladino",
  "tamagrah":"anao, dahllan, elfo, hynne, moreau, silfide, barbaro, bucaneiro, cacador, druida, treinador",
  "teldiskan":"dahllan, gnoll, harpia, hynne, kallyanach, medusa, ogro, trog, barbaro, cacador, druida, lutador",
  "tessalus":"elfo-do-mar, qareen, barbaro, bucaneiro, cacador",
  "toris":"cacador, cavaleiro, guerreiro, ladino, nobre, paladino",
  "tukala":"duende, goblin, kobolds, silfide, barbaro, bardo, cacador, druida, inventor, treinador",
  "ur":"anao, dahllan, eiradaan, elfo, silfide, barbaro, cacador, druida",
  "yasshara":"anao, elfo, finntroll, minotauro, cavaleiro, guerreiro, nobre",
  "zadbblein":"centauro, dahllan, eiradaan, elfo, kallyanach, satiro, tabrachi, trog, arcanista, barbaro, cacador, druida, guerreiro, treinador",
  "zakharov":"anao, centauro, golem, minotauro, trog, barbaro, cavaleiro, guerreiro, lutador, paladino"};
 /* raças com lista própria no quadro de habilidades (vale para maiores e menores) */
 const PROPRIA={envar:'azgher, khalmyr, lin-wu, thyatis',   /* vale mesmo com um arquivo antigo do Mitos ou Envar personalizado */
  'elfo-do-gelo':'allihanna, beluhga, kallyadranoch, marah, megalokk',
  lamia:'canastra, hyninn, irione, kallyadranoch, sszzaas',
  manotauro:'allihanna, deus do medo, hippion, keenn, lamashtu, megalokk, sszzaas, tauron',
  salamandra:'azgher, kallyadranoch, klangor, kurur lianth, rhond, sckhar, thyatis',
  drigg:'allihanna, canastra, hyninn, megalokk, nerelim, oceano',
  "khelk'kar":'altair, kallyadranoch, lamashtu, megalokk, deus do medo'};
 const LIVRES=['humano','meio-elfo','meio-orc','minauro','moreau','finntroll'];
 const VARR={soterrado:'osteon','qareen ubaneri':'qareen','trog anao':'trog'};
 const VARC={necromante:'arcanista','machado de pedra':'barbaro',magimarcialista:'bardo',duelista:'bucaneiro',seteiro:'cacador',miragem:'cacador',vassalo:'cavaleiro',ermitao:'druida',alquimista:'inventor',inovador:'guerreiro',ventanista:'ladino',atleta:'lutador',burgues:'nobre',santo:'paladino'};
 /* herança planar de suraggel → deus do plano */
 const HER={'al-gazara':'nimb',arboria:'allihanna',chacina:'megalokk',deathok:'thwor',magika:'wynna',odisseia:'valkaria',ordine:'khalmyr',pelagia:'oceano',pyra:'thyatis',ramknal:'hyninn',serena:'marah',solaris:'azgher',sombria:'tenebra',sora:'lin-wu',terapolis:'tanna-toh',venomia:'sszzaas',vitalia:'lena',werra:'arsenal',drashantyr:'kallyadranoch'};
 const nomeDeus=s=>k(s).replace(/^o /,'');
 const temRaca=x=>Object.values(D).some(v=>v[0]!='*'&&L(v[0]).includes(x))||Object.values(M).some(v=>v!='*'&&L(v).includes(x));
 /* lista escrita no texto de uma raça/classe do Mitos */
 function doTexto(o,re){const m=o&&String(o.f||'').includes('Mitos')&&JSON.stringify(o).match(re);return m?m[1]:null}
 function racaDe(f){
  const cru=racaBase(f.raca),x=k(cru);if(!x)return {tipo:'livre'};
  const cat=(CAT().rac||[]).find(r=>r.n==cru)||(CAT().rac||[]).find(r=>k(r.n)==x);
  const mit=doTexto(cat,/Devo(?:ção|tos)[.:] ([^."\\]+)/);
  /* Mitos em desenvolvimento, sem área própria de devotos: as raças dele aceitam qualquer divindade */
  if(cat&&String(cat.f||'').includes('Mitos'))return mit&&/nenhuma/.test(k(mit))?{tipo:'nenhuma'}:{tipo:'livre'};
  if(mit){const t=k(mit);return /qualquer/.test(t)?{tipo:'livre'}:/nenhuma/.test(t)?{tipo:'nenhuma'}:{tipo:'lista',l:L(t).map(nomeDeus)}}
  if(PROPRIA[x])return {tipo:'lista',l:L(PROPRIA[x]).map(nomeDeus)};
  const b=VARR[x]||x;
  if(LIVRES.includes(b)||b=='suraggel')return {tipo:'livre'};
  if(temRaca(b)||b=='lefou')return {tipo:'livro',n:b};
  return {tipo:'livre'}}   /* raça própria ou sem lista publicada */
 const classesDe=f=>(f.classes||[]).filter(c=>c.n&&+c.niv>0).map(c=>{const x=k(c.n);const cat=(CAT().cls||[]).find(o=>o.n==c.n);return {nome:c.n,x,base:VARC[x]||k(cat&&cat.v)||x,cat}});
 function classePermite(c,g){
  const mit=doTexto(c.cat,/Devotos\. ([^."\\]+)/);if(mit)return L(k(mit)).map(nomeDeus).includes(g);
  if(M[g])return M[g]=='*'||L(M[g]).includes(c.base);
  const v=D[g];if(!v)return false;
  if(g=='valkaria')return c.base!='druida';
  if(g=='thwor')return c.base!='druida'&&c.base!='paladino';
  if(g=='aharadak')return c.base!='druida'&&c.base!='paladino';
  return L(v[1]).includes(c.base)}
 function racaNaLista(g,r){const t=M[g]||D[g][0];if(t=='*')return true;const l=L(t);return l.includes(r)||((r=='aggelus'||r=='sulfure')&&l.includes('suraggel'))}
 /* '' = pode; senão, o motivo */
 function motivo(f,deus){
  if(!f||!deus||(typeof rxOn=='function'&&rxOn('devo',f)))return '';
  const g=nomeDeus(deus),C=classesDe(f);
  if(C.some(c=>c.x=='usurpador'))return 'o usurpador não pode ter devoção';
  const R=racaDe(f);
  if(g=='glorienn')return !f.raca||k(racaBase(f.raca))=='elfo'?'':`apenas elfos podem ser devotos de ${deus}`;
  if(R.tipo=='nenhuma')return `${f.raca} é devoto apenas de si mesmo`;
  const presas=C.filter(c=>c.base=='druida'||c.base=='paladino');
  if(presas.length){const barra=presas.find(c=>!classePermite(c,g));return barra?`${barra.nome} não pode ser devoto de ${deus}`:''}
  if(!D[g]&&!M[g])return '';                                 /* Panteão ou personalizado */
  if(C.some(c=>c.base=='clerigo'||c.base=='frade'))return '';
  if(g=='aharadak'||g=='valkaria'||g=='thwor')return '';
  if(R.tipo=='livre'||(R.tipo=='lista'&&R.l.includes(g))||(R.tipo=='livro'&&racaNaLista(g,R.n)))return '';
  if(M[g]=='*')return '';
  if(!C.length)return '';                                    /* sem classe ainda: a escolha da classe é que será filtrada */
  if(C.some(c=>classePermite(c,g)))return '';
  if((f.pod||[]).some(p=>{const n=k(p.n);return n=='linhagem abencoada: '+g||(n.startsWith('heranca de ')&&HER[n.slice(11)]==g)}))return '';
  return `nem a raça nem as classes da ficha permitem ${deus}`}
 /* mão dupla: a classe 'n' pode ocupar a posição 'i' sem invalidar a(s) divindade(s) da ficha? */
 function classePode(f,i,n,deuses){
  const outras=(f.classes||[]).filter((c,j)=>j!=i),com={...f,classes:[...outras,{n,niv:1}]},sem={...f,classes:outras};
  return deuses.every(d=>{
   const g=nomeDeus(d);if(g=='glorienn'||!D[g]&&!M[g])return true;        /* Glórienn depende só da raça */
             /* Panteão maior sem lista, ou personalizada: não filtra */
   if(!motivo(com,d))return true;
   /* se o bloqueio já vem de outra classe (druida, paladino, usurpador), não é culpa desta */
   const O=classesDe(sem);return O.some(c=>c.x=='usurpador'||((c.base=='druida'||c.base=='paladino')&&!classePermite(c,g)))})}
 /* raça escolhida e ainda sem classe: a lista mostra só quem aceita a raça (só filtra a lista, não invalida a ficha) */
 function foraDaRaca(f,deus){
  if(!f||!f.raca||classesDe(f).length||(typeof rxOn=='function'&&rxOn('devo',f)))return false;
  const g=nomeDeus(deus),R=racaDe(f);
  if(!D[g]&&!M[g]||M[g]=='*'||g=='aharadak'||g=='valkaria'||g=='thwor')return false;
  if(R.tipo=='lista')return !R.l.includes(g);
  return R.tipo=='livro'&&!racaNaLista(g,R.n)}   /* sem classe, motivo() libera tudo: as listas são filtradas aqui */
 window.DV={foraDaRaca,motivo,classePode,M,validos:(f,l)=>l.filter(d=>!motivo(f,d)),D};
})();
