/* =====================================================================
   FICHAS — baseadas na ficha de personagem do sistema Tormenta20 (Foundry)
   Regras espelhadas do sistema: treino 2/4/6, meio nível, PV/PM por classe,
   Defesa = 10 + atributo + armadura + escudo, penalidade de armadura, carga.
   ===================================================================== */
const ATR=[['for','Força','For'],['des','Destreza','Des'],['con','Constituição','Con'],['int','Inteligência','Int'],['sab','Sabedoria','Sab'],['car','Carisma','Car']];
const ATRN=Object.fromEntries(ATR.map(a=>[a[0],a]));
// k, rótulo, atributo, flags: t=somente treinada · a=penalidade de armadura · s=modificador de tamanho · o=ofício
const PER=[['acro','Acrobacia','des','a'],['ades','Adestramento','car','t'],['atle','Atletismo','for',''],['atua','Atuação','car','t'],['cava','Cavalgar','des',''],['conh','Conhecimento','int','t'],['cura','Cura','sab',''],['dipl','Diplomacia','car',''],['enga','Enganação','car',''],['fort','Fortitude','con',''],['furt','Furtividade','des','as'],['guer','Guerra','int','t'],['inic','Iniciativa','des',''],['inti','Intimidação','car',''],['intu','Intuição','sab',''],['inve','Investigação','int',''],['joga','Jogatina','car','t'],['ladi','Ladinagem','des','ta'],['luta','Luta','for',''],['mist','Misticismo','int','t'],['nobr','Nobreza','int','t'],['perc','Percepção','sab',''],['pilo','Pilotagem','des','t'],['pont','Pontaria','des',''],['refl','Reflexos','des',''],['reli','Religião','sab','t'],['sobr','Sobrevivência','sab',''],['vont','Vontade','sab',''],
 ['alfa','Ofício: Alfaiate','int','to'],['alqu','Ofício: Alquimista','int','to'],['arme','Ofício: Armeiro','int','to'],['arte','Ofício: Artesão','int','to'],['cozi','Ofício: Cozinheiro','int','to'],['enge','Ofício: Engenhoqueiro','int','toa']];
const TAM={min:'Minúsculo',peq:'Pequeno',med:'Médio',gra:'Grande',eno:'Enorme',col:'Colossal'},TAMMOD={min:5,peq:2,med:0,gra:-2,eno:-5,col:-10};
const XPT=n=>n<2?0:1000*(n-1)*n/2;                // XP necessário para ALCANÇAR o nível n
const CUSTO_ATR={'-1':-1,0:0,1:1,2:2,3:4,4:7};     // compra de pontos (10 pontos)
const EXEC={passive:'Passiva',action:'Padrão',move:'Movimento',full:'Completa',reaction:'Reação',free:'Livre',minute:'Minutos',hour:'Horas',day:'Dia',special:'Especial'};
const ALC={self:'Pessoal',touch:'Toque',short:'Curto',medium:'Médio',long:'Longo',spec:'Especial',any:'Ilimitado',km:'km'};
const DUR={inst:'Instantânea',scene:'Cena',turn:'Turno',round:'Rodada',sust:'Sustentada',minute:'Minutos',hour:'Horas',day:'Dias',perm:'Permanente',special:'Especial'};
const ESC={abj:'Abjuração',adv:'Adivinhação',con:'Convocação',enc:'Encantamento',evo:'Evocação',ilu:'Ilusão',nec:'Necromancia',tra:'Transmutação'};
const MTIPO={arc:'Arcana',div:'Divina',uni:'Universal'};
const PTIPO={ability:'Habilidades de classe',classe:'Poderes de classe',escolha:'Escolhas de classe e raça',racial:'Poderes raciais',origem:'Poderes de origem',geral:'Poderes gerais',concedido:'Poderes concedidos',grupo:'Poderes de grupo',distincao:'Poderes de distinção',custom:'Personalizados'};
/* tipos de RD: ficha (f.rdt) + efeitos com alvo "rd:<tipo>" (Automação/Efeitos/temporários). Geral vale contra tudo; o tipo vale só contra aquele dano */
const RDT=[['corte','Corte'],['perf','Perfuração'],['impacto','Impacto'],['fogo','Fogo'],['frio','Frio'],['eletr','Eletricidade'],['acido','Ácido'],['luz','Luz'],['trevas','Trevas'],['essencia','Essência'],['psiq','Psíquico'],['magico','Mágico'],['mundano','Mundano']];
const rdTipoDe=s=>{const n=String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),m=[['cort','corte'],['perfur','perf'],['impact','impacto'],['fogo','fogo'],['igne','fogo'],['frio','frio'],['eletric','eletr'],['acid','acido'],['luz','luz'],['trevas','trevas'],['essenc','essencia'],['psiq','psiq'],['magic','magico'],['mundan','mundano']].find(a=>n.includes(a[0]));return m?m[1]:''};
/* RD específica escrita no campo de texto da ficha (rd.t): “fogo 5, corte 2” → {fogo:5, corte:2}. Tipos desconhecidos são ignorados */
const rdTextoParse=s=>{const o={};String(s||'').split(/[,;·\n]+/).forEach(p=>{const m=p.match(/^\s*([^\d]+?)\s*(\d+)/);if(!m)return;const k=rdTipoDe(m[1]);if(k)o[k]=(o[k]||0)+(+m[2])});return o};
/* resistências condicionais (bônus só contra uma coisa: magia, medo, veneno…): efeitos com alvo "resc:<tipo>" */
const RESC=[['magia','Magia'],['medo','Medo'],['movimento','Efeitos de movimento'],['veneno','Veneno'],['doenca','Doença'],['mental','Efeitos mentais'],['fogo','Fogo'],['frio','Frio'],['eletr','Eletricidade'],['acido','Ácido']];
const rescTxt=d=>RESC.filter(([k])=>d&&d.resc&&d.resc[k]).map(([k,n])=>n.toLowerCase()+' '+(d.resc[k]>0?'+':'')+d.resc[k]).join(' · ');
/* dados extras de dano (ex.: +1d8 de luz): cada automação registra uma função (f,arma,perícia)→[{d:'1d8',t:'luz',n:'Azgher',mult:false}].
   mult:true = os dados multiplicam no crítico. Somam em todo ataque (dano) e na calculadora de arma. */
const XD={fns:[],add(fn){this.fns.push(fn)},lista(f,w,sk){const L=[];this.fns.forEach(fn=>{try{(fn(f,w,sk)||[]).forEach(x=>{if(x&&x.d)L.push(x)})}catch(e){}});return L},
 txt:L=>(L||[]).map(x=>'+'+x.d+(x.t?' '+x.t:'')).join(' ')};
const rdtTxt=d=>RDT.filter(([k])=>d&&d.rdt&&d.rdt[k]).map(([k,n])=>n+' '+(d.rdt[k]>=999?'imune':d.rdt[k])).join(' · ');
const EFALVO=[['per','Todas as perícias'],['atk','Testes de ataque (Luta/Pontaria)'],['dano','Dano das armas'],['crit','Margem de ameaça'],['critm','Multiplicador de crítico'],['passo','Passos de dano'],['def','Defesa'],['res','Resistências (Fort/Refl/Vont)'],['pv','PV máximo'],['pm','PM máximo'],['limpm','Limite de PM por magia'],['cd','CD de habilidades e magias'],['carga','Limite de carga'],['rd','Redução de dano (RD geral)'],...RDT.map(r=>['rd:'+r[0],'RD contra '+r[1].toLowerCase()]),...RESC.map(r=>['resc:'+r[0],'Resistência contra '+r[1].toLowerCase()+' (só contra isso)']),['desl','Deslocamento (m)'],['deslv','Deslocamento de voo (m)'],['desln','Deslocamento de natação (m)'],['natdesl','Natação igual ao deslocamento (1 = sim)'],['camufl','Camuflagem leve (1 = sim)'],['camuft','Camuflagem total (1 = sim)'],['camufs','Camuflagem total só submerso (1 = sim)'],...ATR.map(a=>['atr:'+a[0],'Atributo '+a[1]]),...ATR.map(a=>['satr:'+a[0],'Perícias de '+a[1]+' (todas baseadas em '+a[2]+')']),...PER.map(p=>['sk:'+p[0],'Perícia: '+p[1]])];

/* ---------- catálogo (poderes, magias, classes, raças do compêndio do Foundry) ---------- */
const CAT=()=>CATALOGO;

/* Suraggel é a raça; Aggelus e Sulfure são as divisões. Internamente o catálogo usa o nome da divisão;
   a ficha e as listas mostram "Suraggel (Divisão)". */
const racaNome=n=>/^(aggelus|sulfure)$/i.test(n||'')?`Suraggel (${n})`:n;
const racaBase=n=>String(n||'').replace(/^\s*suraggel\s*\(\s*(aggelus|sulfure)\s*\)\s*$/i,'$1');
/* ---------- campo "s" com vários valores (ex.: "Lena, Thyatis", "Anão, Hobgoblin") ----------
   sToks('Lena, Thyatis') → ['Lena','Thyatis'] · sTem(s,'Lena') → true · sOpcoes(lista) → opções únicas p/ filtros.
   Também reconhece "Suraggel (Aggelus)" como Suraggel e Aggelus, e "Qareen da Luz" como Qareen. */
function sToks(s){
 if(!s)return[];
 const out=[],bruto=String(s).replace(/Qareen da Água, Ar, Fogo ou Terra/g,m=>m.replace(/, /g,'§'));
 bruto.split(/,\s*/).forEach(t=>{
  t=t.replace(/§/g,', ').trim();if(!t)return;
  const par=t.match(/^(.+?)\s*\(([^)]+)\)$/);
  if(par){out.push(par[1]);if(/^[A-ZÀ-Ý]/.test(par[2]))out.push(par[2])}
  else out.push(t);
  if(/^(Aggelus|Sulfure)$/.test(t))out.push('Suraggel');
  const fam=t.match(/^(Qareen|Moreau)\s+(da|das|do|dos)\b/);if(fam)out.push(fam[1])});
 return out}
const sTem=(s,v)=>{v=norm(v||'');return sToks(s).some(t=>norm(t)==v)};
/* filtro dependente: o 2º filtro de poderes muda conforme o tipo escolhido */
const SUBPH={classe:'Todas as classes e variantes',ability:'Todas as classes',racial:'Todas as raças',origem:'Todas as origens',concedido:'Todas as divindades',escolha:'Qualquer classe ou raça',grupo:'Qualquer grupo',distincao:'Qualquer distinção',geral:'Qualquer origem'};
const subPh=t=>SUBPH[t]||'Classe / raça / origem / divindade';
function sOpcoes(lista){
 const m=new Map();
 lista.forEach(p=>sToks(p.s).forEach(t=>{const k=norm(t);if(!m.has(k))m.set(k,t)}));
 return[...m.values()].sort((a,b)=>racaNome(a).localeCompare(racaNome(b),'pt',AZO))}

/* ---------- utilitários ---------- */
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const sgn=n=>(n>=0?'+':'−')+Math.abs(n);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
function getp(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o)}
function setp(o,p,v){const ks=p.split('.');let a=o;for(let i=0;i<ks.length-1;i++){a=a[ks[i]]??=(/^\d+$/.test(ks[i+1])?[]:{})}a[ks[ks.length-1]]=v}
function fill(o,d){for(const k in d){if(o[k]==null)o[k]=JSON.parse(JSON.stringify(d[k]));else if(d[k]&&typeof d[k]=='object'&&!Array.isArray(d[k]))fill(o[k],d[k])}return o}
const walletC=d=>Math.round(num(d.tc)+num(d.ts)*10+num(d.to)*100+num(d.tp)*1000);   // em cobres (1 T$ = 10 TC)
function spendC(d,amt){const tot=walletC(d);if(amt>tot)return null;let r=tot-amt;const o={tp:0,to:0,ts:0,tc:0};
 for(const [k,v] of [['tp',1000],['to',100]]){const keep=Math.min(Math.floor(num(d[k])),Math.floor(r/v));o[k]=keep;r-=keep*v}
 o.ts=Math.floor(r/10);o.tc=r%10;return o}
function addC(d,amt){const o={...d};o.tc=Math.round(num(o.tc))+amt%10;o.ts=Math.round(num(o.ts))+Math.floor(amt/10);if(o.tc>=10){o.ts+=Math.floor(o.tc/10);o.tc%=10}return o}

/* ---------- estado inicial das calculadoras (persistido na ficha) ---------- */
const CALC0=()=>({ct:'arma',
 w:{src:'',dano:'1d8',critA:20,critM:2,atq:'luta',datr:'for',ba:0,bd:0,mods:[],rd:0,mult:1,def:15,n:1,pool:'',pn:2,mel:[],enc:[],ini:''},
 m:{src:'',ci:1,base:'',nome:'',dano:'',ap:{},mods:[],half:false,ritual:false,limExtra:0,flat:0,extra:'',rodadas:1},
 sim:{on:false,niv:'',atr:{for:0,des:0,con:0,int:0,sab:0,car:0}},
 log:[]});

/* estado das regras opcionais por ficha (ver js/regras.js) */
const RX0=()=>({idade:'jovem',comp:'',super:false,idc:[],obj:{t:'',txt:'',ben:false,pen:false,ok:false},papel:'',les:0,mb:{v:0,t:0}});

/* origens: a principal (f.origem) e as extras (f.oris). Converte a antiga "2ª origem" (aj.origem2 + origem2). */
function origensDe(f){if(!Array.isArray(f.oris))f.oris=[];
 if(f.aj&&f.aj.origem2){f.oris.unshift(f.origem2||'');f.aj.origem2=false;f.origem2=''}
 return[f.origem,...f.oris].filter(Boolean)}

/* ---------- ficha em branco ---------- */
function blank(){return{id:uid(),pasta:'',nome:'Novo personagem',jog:'',raca:'',origem:'',oris:[],div:'',dist:[],distOk:{},tam:'med',xp:0,
 classes:[{n:'',niv:1,pv:0,pm:0}],
 attr:Object.fromEntries(ATR.map(a=>[a[0],{b:0,r:0,t:0}])),
 pv:{v:0,t:0,max:0},pm:{v:0,t:0,max:0},def:{atr:'des',o:0},desl:9,
 img:'',imgPos:{x:50,y:50},imgZ:1,bioImg:{t:'g',r:'1/1'},calc:CALC0(),per:{},fav:{},inv:[],din:{tp:0,to:0,ts:0,tc:0},pod:[],mag:[],plano:[],plRev:true,cont:[],parc:[],ef:[],hist:[],rx:RX0(),
 rd:{v:0,t:''},macros:[],bio:{apar:'',pers:'',hist:'',obj:'',notas:''},prof:{armas:[],arm:[]},idiomas:'',tracos:'',
 aj:{auto:true,efauto:true,showR:true,showT:false,platina:false,meioDef:false,manual:false,pvNivel:0,pmNivel:0,pvBonus:0,pmBonus:0,cargaBase:10,cdAtr:'int'}}}

/* ---------- estado + persistência ---------- */
let FX={ativa:'',fichas:[],pastas:[]},FXERR=false;
try{const s=JSON.parse(localStorage.getItem('arton_fichas_v1')||'null');if(s&&Array.isArray(s.fichas)){FX=s;FX.fichas.forEach(f=>fill(f,blank()))}}catch(e){FXERR=true}
/* pastas da lateral: {id,n,p(pai),o(aberta)}; cada ficha guarda f.pasta (id da pasta ou '') */
if(!Array.isArray(FX.pastas))FX.pastas=[];
FX.pastas=FX.pastas.filter(p=>p&&p.id&&typeof p.n=='string');
FX.pastas.forEach(p=>{if(p.p&&!FX.pastas.some(q=>q.id==p.p)||p.p==p.id)p.p='';if(p.o===undefined)p.o=true});
FX.fichas.forEach(f=>{if(f.pasta&&!FX.pastas.some(p=>p.id==f.pasta))f.pasta=''});
/* fichas de campanha (nuvem) ficam só na memória: NVMETA[id] = {camp,kind,rev,edit,snap...} (ver js/nuvem.js) */
const NVMETA={},ehNuvem=f=>!!(f&&NVMETA[f.id]);
let _st;function save(){clearTimeout(_st);_st=setTimeout(saveNow,200)}
function saveNow(){try{localStorage.setItem('arton_fichas_v1',JSON.stringify(Object.assign({},FX,{fichas:FX.fichas.filter(f=>!ehNuvem(f))})));FXERR=false}catch(e){FXERR=true}
 if(typeof nvAposSalvar=='function')nvAposSalvar();
 if(typeof vcAposSalvar=='function')vcAposSalvar();
 if(typeof scAposSalvar=='function')scAposSalvar()}
addEventListener('pagehide',saveNow);
const cur=()=>FX.fichas.find(f=>f.id==FX.ativa)||null;
function novaFicha(f0,pasta){const f=f0||blank();if(pasta!==undefined)f.pasta=pasta;FX.fichas.push(f);FX.ativa=f.id;save();if(view=='fichas')renderFichas();return f}

/* poder “automático por nome”: a ficha tem o poder e ele não foi desligado na aba Automação (o.on=false) */
const podAuto=(f,nome)=>((f&&f.pod)||[]).some(p=>p.n==nome&&p.on!==false);
/* espaço que um item ocupa de fato (1 unidade): Inventário organizado reduz 1/2 → 1/4 */
const espEf=(f,i)=>podAuto(f,'Inventário organizado')&&num(i.esp)==0.5?0.25:num(i.esp);

/* ---------- efeitos ativos → somas por alvo ---------- */
function efSoma(f){const E={};f.ef.forEach(e=>{if(e.on&&(!e.esc||e.esc=='all'))E[e.alvo]=(E[e.alvo]||0)+num(e.v)});
 /* efeitos de automação “gerais”; os com escopo (só uma arma, só Luta…) são somados por arma em derive() */
 if(typeof efAtivos=='function')efAtivos(f).forEach(x=>{if(x.esc!='all')return;E[x.alvo]=(E[x.alvo]||0)+x.v});
 if(typeof rxEfeitos=='function')rxEfeitos(f,E);return E}

/* ---------- itens do inventário a partir dos itens da loja ---------- */
const sint=s=>{const m=String(s??'').replace(/[–−—]/g,'-').match(/-?\d+/);return m?parseInt(m[0]):0};
const penNeg=s=>{const m=String(s??'').replace(/[–−—]/g,'-').match(/-?\d+/);return m?-Math.abs(parseInt(m[0])):0};
const RANGED=/arco|besta|funda|zarabatana|boleadeira|chakram|shuriken|rede|azagaia|tai-tai|pistola|mosquete|garrucha|canh|traque|arcabuz|bacamarte|sifão|balestra|lança de fogo|arpão/i;
function novoItem(i){
 const s=i.s||{},esp=s['Espaços']=='*'?1:(parseFloat(String(s['Espaços']).replace(',','.'))||0);
 const it={id:uid(),k:key(i),n:i.n,c:i.c,tipo:'item',q:1,esp,p:i.p,eq:false,car:true,d:(i.txt||'').slice(0,900)};
 if(/^Armas/.test(i.c)&&!/mágicas/.test(i.c)){
  const dm=String(s['Dano']||'').match(/\d+d\d+/),cr=String(s['Crítico']||'');
  const cm=cr.match(/^(?:(\d+))?(?:\/)?(?:x(\d+))?$/)||[];
  const pont=i.c=='Armas de fogo'||(s['Alcance']&&s['Alcance']!='—'&&RANGED.test(i.n));
  Object.assign(it,{tipo:'arma',dano:dm?dm[0]:'',critA:+cm[1]||20,critM:+cm[2]||2,alc:s['Alcance']||'—',tdano:s['Tipo']||'',atq:pont?'pont':'luta',datr:pont?'':'for',ba:0,bd:0,dd:s['Dano']||''});
 }else if(/^Armaduras (leves|pesadas)/.test(i.c)){Object.assign(it,{tipo:'armadura',def:sint(s['Defesa']),pen:penNeg(s['Penalidade']),pesada:/pesadas/.test(i.c)})}
 else if(i.c=='Escudos'){Object.assign(it,{tipo:'escudo',def:sint(s['Defesa']),pen:penNeg(s['Penalidade']),pesada:false})}
 else if(i.n=='Espada-Deus'){Object.assign(it,ED_ITEM)}
 return it}
/* ---------- Espada-Deus (artefato, JdA p. 346) ----------
   Espada longa (19) atroz, precisa, pungente, ameaçadora, magnífica e veloz, dano básico 2d12.
   Ameaçadora duplica a margem (19 → 17) antes da Precisa (+1 → 16). Pungente +2 ataque e Atroz +2 dano (totais da Tabela 3-8),
   Magnífica +4 ataque e dano → +6/+6. Ignora RD, crítico vale até contra imunes, indestrutível. Só usa quem tiver
   15 níveis em classes com Luta como perícia inicial (os demais erram todos os ataques). Ajuste ED_CLASSES se a sua mesa usar outra lista. */
const ED_CLASSES=['barbaro','bucaneiro','cacador','cavaleiro','guerreiro','lutador','paladino'];
const ED_ITEM={tipo:'arma',art:'espada-deus',esp:1,dano:'2d12',critA:16,critM:2,alc:'—',tdano:'Corte',atq:'luta',datr:'for',ba:6,bd:6,dd:'2d12',
 d:'Artefato: espada longa atroz, precisa, pungente, ameaçadora, magnífica e veloz (dano 2d12; +6 em ataque e dano; ameaça 16). Ignora redução de dano, seus críticos afetam até criaturas imunes a crítico e ela é indestrutível. Veloz: Ataque Extra do guerreiro, só com esta arma. Só quem tem 15 níveis em classes com Luta como perícia inicial consegue usá-la; os demais erram todos os ataques.'};
const edNiv=f=>(f.classes||[]).reduce((a,c)=>ED_CLASSES.some(k=>norm(c.n||'').includes(k))?a+(+c.niv||0):a,0);
const edOk=f=>edNiv(f)>=15;
/* Empilhamento: unidades idênticas (mesmas melhorias, encantos, descrição etc.) viram um só item com quantidade.
   Itens equipados nunca são juntados. Armas, armaduras e escudos entram separados (dá para empilhar à mão com ⧉). */
const pilhaChave=it=>JSON.stringify(Object.keys(it).filter(k=>!['id','q','eq'].includes(k)&&it[k]!=null&&!(Array.isArray(it[k])&&!it[k].length)).sort().map(k=>[k,it[k]]));
const pilhaIguais=(f,it)=>{const c=pilhaChave(it);return f.inv.filter(x=>x!==it&&!x.eq&&pilhaChave(x)===c)};
function guardarItem(f,it){const alvo=it.tipo=='item'&&!it.eq?pilhaIguais(f,it)[0]:null;if(alvo){alvo.q+=it.q;return alvo}f.inv.push(it);return it}
function empilhar(f,it){const L=pilhaIguais(f,it);for(const x of L){it.q+=x.q;f.inv.splice(f.inv.indexOf(x),1)}return L.length}
function addInv(f,i,q){const n=Math.max(1,Math.round(q)||1),L=[];for(let x=0;x<n;x++){const it=guardarItem(f,typeof ITM=='object'?ITM.aplica(novoItem(i)):novoItem(i));if(!L.includes(it))L.push(it)}return L}
/* armadura: só uma equipada; escudo: só um, a menos que a opção “vários escudos” (aj.multEsc) esteja ligada */
const eqUnico=(f,it)=>it.tipo=='armadura'||(it.tipo=='escudo'&&!(f.aj&&f.aj.multEsc));
function autoEquipar(f,items){const vistos=new Set();for(const it of items){
 if(it.tipo=='armadura'&&!f.inv.some(x=>x.eq&&x.tipo=='armadura'))it.eq=true;
 if(it.tipo=='escudo'&&!f.inv.some(x=>x.eq&&x.tipo=='escudo'))it.eq=true;
 if(it.tipo=='arma'&&!vistos.has(it.k)&&f.inv.filter(x=>x.eq&&x.tipo=='arma').length<2){it.eq=true;vistos.add(it.k)}}}
function comprar(){
 const f=FX.fichas.find(x=>x.id==buyerId);if(!f)return toast('Escolha uma ficha para receber a compra');
 const c=calc();if(!c.L.length)return;const nd=spendC(f.din,Math.round(c.tot*10));if(!nd)return toast('Saldo insuficiente');
 f.din=nd;const novos=c.L.flatMap(l=>addInv(f,l.i,l.q));if(autoEquip)autoEquipar(f,novos);
 f.hist.unshift({t:Date.now(),itens:c.L.map(l=>({k:l.k,n:l.i.n,q:l.q,tot:l.tot})),sub:c.sub,d:c.d,a:c.a,total:c.tot});f.hist.length=Math.min(f.hist.length,60);
 cart={};gadj={d:{u:'%',v:''},a:{u:'%',v:''}};$('gdv').value=$('gav').value='';save();drawCart();
 toast(`Enviado para ${f.nome||'a ficha'}: − ${T(c.tot)}`);if(view=='fichas')renderFichas()}
function estornar(f){const h=f.hist.shift();if(!h)return;
 h.itens.forEach(x=>{let falta=x.q;/* tira das últimas entradas primeiro, preferindo itens sem melhorias/encantos */
  const L=f.inv.filter(i=>i.k==x.k).sort((a,b)=>((a.mel||[]).length+(a.enc||[]).length)-((b.mel||[]).length+(b.enc||[]).length)||f.inv.indexOf(b)-f.inv.indexOf(a));
  for(const it of L){if(falta<=0)break;const t=Math.min(falta,it.q);it.q-=t;falta-=t;if(it.q<=0)f.inv.splice(f.inv.indexOf(it),1)}});
 f.din=addC(f.din,Math.round(h.total*10));save();renderFichas();toast('Compra estornada: + '+T(h.total))}

/* ---------- cálculo derivado (espelha o sistema do Foundry) ---------- */
const skillList=f=>[...PER.map(p=>({k:p[0],l:p[1],at:p[2],fl:p[3]})),...Object.entries(f.per).filter(([k,v])=>v.custom).map(([k,v])=>({k,l:v.n||'Perícia',at:v.at0||'int',fl:'',custom:true}))].sort((a,b)=>AZ(a.l,b.l));
function derive(f,tk){
 if(typeof dstEnriquecer=='function')dstEnriquecer(f);
 const E=efSoma(f),A=f.aj;
 const nivel=f.classes.reduce((a,c)=>a+(+c.niv||0),0),meio=Math.floor(nivel/2),treino=nivel>14?6:nivel>6?4:2;
 const atr={};ATR.forEach(([k])=>{const a=f.attr[k];atr[k]=num(a.b)+num(a.r)+num(a.t)+(E['atr:'+k]||0)});
 if(typeof AUA=='object')ATR.forEach(([k])=>atr[k]+=AUA.soma(f,k));   /* Aumento de Atributo (js/fichas/aumento-atributo.js) */
 const PT=typeof paAplica=='function'?paAplica(f,E,atr):new Set();
 let pv=0,pm=0;
 f.classes.forEach((c,ci)=>{for(let i=1;i<=(+c.niv||0);i++){pv+=Math.max((ci==0&&i==1?4:1)*num(c.pv)+num(A.pvNivel)+atr[podAuto(f,'Dom da Esperança')?'sab':'con'],1);pm+=num(c.pm)+num(A.pmNivel)}});
 /* atributo-chave no total de PM (Magias, Abençoado, Charme). Cada atributo soma uma vez só. aj.pmAtr=false desliga. */
 if(A.pmAtr!==false){const ks=new Set(),CH={bardo:'car',clerigo:'sab',druida:'sab',usurpador:'car',paladino:'car',santo:'car',ventanista:'car'};
  f.classes.forEach(c=>{if(!(+c.niv>0))return;const n=norm(c.n||'').trim();if(CH[n])ks.add(CH[n]);
   if(n=='arcanista'){const cam=(f.pod||[]).map(p=>norm(p.n||'')).find(x=>/^(mago|bruxo|feiticeiro)\b/.test(x));ks.add(cam?(cam.startsWith('feiticeiro')?'car':'int'):(A.cdAtr||'int'))}});
  (A.pmAtrX||[]).forEach(k=>ks.add(k));   /* atributos marcados na ficha importada do Foundry */
  ks.forEach(k=>pm+=atr[k]||0)}
 const pvMax=A.manual?num(f.pv.max):Math.floor(pv+num(A.pvBonus)+(E.pv||0)),pmMax=A.manual?num(f.pm.max):Math.floor(pm+num(A.pmBonus)+(E.pm||0));
 /* magias que aumentam atributo (Mente/Físico Divino…): somadas depois de PV e PM, que não mudam */
 if(window.EMG&&EMG.atrBonus)for(const [k,v] of Object.entries(EMG.atrBonus(f,{...atr},tk)))atr[k]+=v;
 const arm=f.inv.find(i=>i.eq&&i.tipo=='armadura'),escAll=f.inv.filter(i=>i.eq&&i.tipo=='escudo'),esc=escAll[0],escs=A.multEsc?escAll:(esc?[esc]:[]);   // aj.multEsc: vários escudos equipados somam Defesa e penalidade
 if(typeof ITM=='object')ITM.efeitos(f,E,atr);
 const defAtr=f.def.atr?(arm&&arm.pesada?0:atr[f.def.atr]):0;
 const def=10+(A.meioDef?meio:0)+defAtr+(arm?num(arm.def):0)+escs.reduce((a,x)=>a+num(x.def),0)+num(f.def.o)+(E.def||0);
 const pda=(arm?num(arm.pen):0)+escs.reduce((a,x)=>a+num(x.pen),0);
 // Sem proficiência com a armadura/escudo equipado, a penalidade vale para TODAS as perícias (e ataques); com proficiência, só para as perícias marcadas com “pda”.
 const PR=(f.prof&&f.prof.arm)||[],semProf=[];
 if(arm&&!PR.includes(arm.pesada?'pes':'lev'))semProf.push({it:arm,tipo:arm.pesada?'armadura pesada':'armadura leve',k:arm.pesada?'pes':'lev'});
 if(!PR.includes('esc'))escs.forEach(x=>semProf.push({it:x,tipo:'escudo',k:'esc'}));
 const pdaAll=semProf.reduce((a,x)=>a+num(x.it.pen),0);
 const sk={};let trein=0;
 skillList(f).forEach(s=>{const st=f.per[s.k]||{},at=st.at||s.at;const ax=Array.isArray(st.ax)?st.ax.filter(k=>k in atr&&k!=at):[];let t=meio+atr[at]+ax.reduce((a,k)=>a+atr[k],0)+(st.tr||PT.has(s.k)?treino:0)+num(st.o)+(E.per||0)+(E['sk:'+s.k]||0)+(E['satr:'+at]||0)+ax.reduce((a,k)=>a+(E['satr:'+k]||0),0);
  if(s.fl.includes('a'))t+=pda;else t+=pdaAll;if(s.fl.includes('s'))t+=TAMMOD[typeof rxTam=='function'?rxTam(f):f.tam]||0;
  if(s.k=='luta'||s.k=='pont')t+=E.atk||0;if(s.k=='fort'||s.k=='refl'||s.k=='vont')t+=E.res||0;
  sk[s.k]={tot:t,at,ax,tr:!!st.tr||PT.has(s.k)};if(st.tr||PT.has(s.k))trein++});
 /* Inventário organizado (JdA p. 130): +Inteligência no limite de espaços; itens de 1/2 espaço ocupam 1/4 */
 const invOrg=podAuto(f,'Inventário organizado'),bIO=invOrg?atr.int:0;
 const vFor=atr.for,limite=num(A.cargaBase)+(vFor>0?vFor*2:vFor)+(E.carga||0)+bIO,max=limite*2;
 const espIt=i=>invOrg&&num(i.esp)==0.5?0.25:num(i.esp);
 const peso=Math.round(f.inv.reduce((a,i)=>a+(i.car?num(i.q)*espIt(i):0),0)*100)/100;
 const carga={v:peso,limit:limite,max,pct:clamp(peso*100/(max||1),0,100),sob:peso>limite,acima:peso>max,io:invOrg,ioBonus:bIO};
 const cd=10+meio+atr[A.cdAtr||'int']+(E.cd||0),rd=Math.max(0,num(f.rd&&f.rd.v)+(E.rd||0));
 const rdtTx=rdTextoParse(f.rd&&f.rd.t),rdt={};RDT.forEach(([k])=>{const v=Math.max(0,num(f.rdt&&f.rdt[k])+(rdtTx[k]||0)+(E['rd:'+k]||0));if(v)rdt[k]=v});
 const AE=(typeof efAtivos=='function'?efAtivos(f).filter(x=>x.esc!='all'):[]).concat((f.ef||[]).filter(e=>e.on&&e.esc&&e.esc!='all').map(e=>({alvo:e.alvo,v:num(e.v),esc:e.esc})));   // efeitos de arma com escopo
 const atq=[desarmado(f),...(typeof PEXT=='object'?PEXT.naturais(f):f.natural||[]),...f.inv.filter(i=>i.tipo=='arma'&&i.eq)].map(w=>{
  /* Arremesso Atlético: só no ataque à distância (o corpo a corpo com a mesma arma não muda) */
  if(typeof LUT=='object'&&(w.sk||w.atq)=='pont')w={...w,...LUT.arremesso(f,w)};
  const sk0=w.sk||w.atq||'luta';const lv0=typeof rxLeve=='function'?rxLeve(w,sk0,atr,f):0,datr=lv0&&rxOn('leves',f)&&(!w.nat||w.datr=='for')?'des':w.datr;
  /* atributo do ataque escolhido na arma (armas naturais): troca o da perícia, junto com os bônus ligados ao atributo */
  const at0=sk[sk0].at,atA=w.aatr&&w.aatr in atr?w.aatr:at0,lv=w.aatr?0:lv0,troca=atA==at0?0:atr[atA]-atr[at0]+(E['satr:'+atA]||0)-(E['satr:'+at0]||0);
  const sc=AE.filter(x=>efEscCasa(x.esc,w,sk0)),S=a=>sc.filter(x=>x.alvo==a).reduce((s,x)=>s+x.v,0);
  const dEf=(E.dano||0)+S('dano'),bonusD=(datr?atr[datr]:0)+num(w.bd)+dEf;
  const xdL=XD.lista(f,w,sk0);
  const fp=[];if(datr&&atr[datr])fp.push([ATRN[datr][2],atr[datr]]);if(num(w.bd))fp.push(['bônus da arma',num(w.bd)]);if(dEf)fp.push(['efeitos',dEf]);
  /* margem de ameaça, multiplicador e passos de dano (automação + aba Efeitos) */
  const critA0=w.critA||20,critM0=w.critM||2,critA=clamp(critA0-(E.crit||0)-S('crit'),2,20),critM=Math.max(2,critM0+(E.critm||0)+S('critm'));
  const ab=typeof SELV=='object'?SELV.bonus(f,w,atr,atA,datr):null;
  const passos=(E.passo||0)+S('passo')+(ab?ab.passo:0)+(typeof BRD=='object'?BRD.passo(f,w):0),dano0=w.dano||'',dano=typeof passoDano=='function'?passoDano(dano0,passos):dano0;
  const mods=[];xdL.forEach(x=>mods.push(`${x.d}${x.t?' de '+x.t:''}${x.n?' ('+x.n+')':''}`.replace(/^/,'+')));if(critA!=critA0)mods.push(`ameaça ${critA0}→${critA}`);if(critM!=critM0)mods.push(`mult. x${critM0}→x${critM}`);if(dano!=dano0)mods.push(`dano ${dano0}→${dano}`);if(S('atk'))mods.push(`ataque ${sgn(S('atk'))}`);if(S('dano'))mods.push(`dano fixo ${sgn(S('dano'))}`);
  const ge=typeof GEST=='object'?GEST.atq(f,w,atr,atA,lv):0;if(ge)mods.push(`Guerreiro Estelar: Int no ataque ${sgn(ge)}`);
  if(ab)mods.push('Abençoar Arma: mágica'+(ab.atq||ab.dano?', usa Sabedoria':''));
  const ed=w.art=='espada-deus',bloq=ed&&!edOk(f);if(ed){mods.push('ignora RD','crítico afeta imunes');if(bloq)mods.push('⚠ exige 15 níveis em classe com Luta: erra todos os ataques')}
  return {xd:xdL,xdT:XD.txt(xdL),arrDes:!!w.arrDes,nat:!!w.nat,bloq,ignRD:ed,critImune:ed,id:w.id,n:w.n,sk:sk0,bAtq:sk[sk0].tot+troca+num(w.ba)+lv+S('atk')+(ab?ab.atq:0)+ge,flat:bonusD+(ab?ab.dano:0),fp:ab&&ab.dano?[...fp,['Sabedoria (Abençoar Arma)',ab.dano]]:fp,dano,danoBase:dano0,passos,danoF:dano?dano+(bonusD+(ab?ab.dano:0)?(bonusD+(ab?ab.dano:0)>0?'+':'')+(bonusD+(ab?ab.dano:0)):''):'',critA,critM,critA0,critM0,mods,tdano:w.tdano||'',alc:w.alc||'—'}});
 const xpA=XPT(nivel),xpN=XPT(nivel+1);
 const resc={};RESC.forEach(([k])=>{const v=E['resc:'+k]||0;if(v)resc[k]=v});
 return {resc,E,cds:typeof cdsCalc=='function'?cdsCalc(f,E):{},nivel,meio,treino,atr,rd,rdt,pvMax,pmMax,def,pda,pdaAll,semProf,sk,carga,cd,atq,trein,arm,esc,escs,wallet:walletC(f.din),xpA,xpN,xpPct:nivel>=20?100:clamp((num(f.xp)-xpA)*100/(xpN-xpA||1),0,100)}}

/* ---------- rolagens ---------- */
const ROLLS=[];
/* sufixos de dado dos macros/chat, aceitos também no dano: e5 ou !5 (explode em 5+) · ! (explode no máximo) · r1 (rerrola) · kh/kl/dl/dh */
const DADO_SUF='(?:!\\d*|af|(?:kh|kl|k|dl|dh|ro|r|e)\\d+)*';
function dadoMods(md){const m={};String(md).toLowerCase().replace(/(af|!|kh|kl|k|dl|dh|ro|r|e)(\d*)/g,(x,t,v)=>{if(t=='af')m.af=1;else if(t=='!'||t=='e')m.ex=+v||0;else if(t=='r'||t=='ro')m.rr=+v;else m[t=='k'?'kh':t]=+v});return m}
/* rola um termo com sufixo (motor do chat, js/dados.js). maxi: maior resultado sem explosões */
function dadoEspecial(n,f,md,maxi,rr){const m=dadoMods(md);if(rr&&m.rr==null)m.rr=rr;if(m.kh!=null||m.kl!=null||m.dl!=null||m.dh!=null)m.mod=1;
 if(maxi){const q=m.kh??m.kl,k=q!=null?Math.min(n,q):Math.max(0,n-(m.dl??m.dh??0));return {v:k*f,s:n+'d'+f+md+' = '+k*f}}
 return dxDados(n,String(f),m,{})}
function rolar(expr,mult,max,rr){   /* rr: rerrola uma vez os resultados até essa face, só no primeiro grupo (os dados da arma) */let tot=0,det=[],first=true;
 String(expr).replace(/\s+/g,'').replace(new RegExp('([+-]?)(\\d*)d(\\d+)('+DADO_SUF+')|([+-]?\\d+)','gi'),(m,s,n,fc,md,k)=>{
  if(fc){let nn=(+n||1);const re=first?rr||0:0;if(first&&mult>1){nn*=mult}first=false;const sg1=s=='-'?-1:1;
   if(md){if(md=='af'&&max){tot+=sg1*nn*+fc;det.push(nn+'d'+fc+' = '+nn*+fc);return m}const x=dadoEspecial(nn,+fc,md,max,re);tot+=sg1*x.v;det.push((sg1<0?'−':'')+x.s);return m}
   const tx=[],rs=Array.from({length:nn},()=>{if(max)return +fc;const v=dR(fc);if(v>re){tx.push(v);return v}const w=dR(fc);tx.push(v+'→'+w);return w});tot+=sg1*rs.reduce((a,b)=>a+b,0);det.push((sg1<0?'−':'')+nn+'d'+fc+'['+tx.concat(max?rs:[]).join(',')+']')}
  else{tot+=+k;det.push(k)}return m});
 return {tot,det:det.join(' ')}}
/* Mesa/chat (js/chat.js): cada rolagem da ficha também vai para o chat (e, em campanha, para a mesa). */
const CHHOOK={grp:null};
function chGrupo(fn){const g=CHHOOK.grp=[];try{fn()}finally{CHHOOK.grp=null}if(g.length&&window.chPublicaGrupo)window.chPublicaGrupo(g.reverse())}
function logRoll(titulo,formula,detalhe,total,cls){ROLLS.unshift({titulo,formula,detalhe,total,cls,h:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})});ROLLS.length=Math.min(ROLLS.length,40);
 {const p={titulo:String(titulo),formula:String(formula),detalhe:String(detalhe),total:String(total),cls:cls||''};if(CHHOOK.grp)CHHOOK.grp.push(p);else if(window.chPublicaGrupo)window.chPublicaGrupo([p])}
 const r=$('rolls');if(r)r.innerHTML=rollsHTML();toast(`${titulo}: ${total}`)}
/* detalhe da rolagem em linhas: fórmula, dados e cada modificador (separados por “ · ”) um embaixo do outro */
const rolLinhas=(...p)=>p.filter(Boolean).join(' · ').split(' · ').filter(Boolean).map(l=>`<span class="rln">${esc(l)}</span>`).join('');
const rollsHTML=()=>ROLLS.map(r=>`<div class="rl ${r.cls||''}"><b>${esc(r.titulo)}</b><span class="r">${r.total}</span><small>${rolLinhas(r.formula,r.detalhe,r.h)}</small></div>`).join('')||'<p class="dica">Clique num atributo, perícia ou ataque para rolar.</p>';
/* --- modo de rolagem: n=normal · v=vantagem (2d20, fica o maior) · d=desvantagem (2d20, fica o menor).
   Shift+clique força vantagem; Alt ou Ctrl+clique força desvantagem. --- */
const RM={m:(()=>{try{localStorage.removeItem('arton_rmodo')}catch(e){}return 'n'})()};   /* sempre abre em Normal (o modo escolhido vale só até recarregar) */
let LASTEV={s:false,a:false};
document.addEventListener('click',e=>{LASTEV={s:e.shiftKey,a:e.altKey}},true);
const rmodo=(forca)=>forca&&forca!='auto'?forca:LASTEV.s?'v':LASTEV.a?'d':RM.m;
/* janela de modificadores antes de rolar (js/fichas/rolmod.js): ligada por padrão; desliga pelo botão da barra de rolagem */
const RMOD={on:(()=>{try{return localStorage.getItem('arton_rmod')!='0'}catch(e){return true}})()};
const RMODO_L={n:'',v:'vantagem',d:'desvantagem'};
/* rola 1d20 respeitando o modo; devolve {r, txt} — txt já pronto para o detalhe */
/* pool = {n:2..10, r:'kh1'|'kl1'|'dl1'|'dh1'} (janela de modificadores): rola n d20 e fica com o melhor (kh), o pior (kl) ou descarta o menor (dl) / o maior (dh); soma os que ficam.
   Devolve também mx (maior d20 mantido, para crítico), un (ficou só 1 dado) e f (fórmula, ex.: 3d20kh1). */
const RPOOL_L={kh:n=>'melhor de '+n,kl:n=>'pior de '+n,dl:()=>'descartando o menor',dh:()=>'descartando o maior'};
function d20(modo,pool,max){
 if(max)return {r:20,mx:20,un:true,txt:'d20=20 (valor máximo)',modo:'n'};   /* janela de modificadores: “rolar o valor máximo possível” */
 if(pool&&pool.n>1&&pool.r&&typeof mcDrop=='function'){const n=Math.max(2,Math.min(10,pool.n|0)),rs=Array.from({length:n},()=>dR(20)),dr=mcDrop(rs,pool.r),kept=rs.filter((_,i)=>!dr.has(i)),r=kept.reduce((a,b)=>a+b,0);
  return {r,mx:kept.length?Math.max(...kept):0,un:kept.length==1,f:n+'d20'+pool.r,txt:`d20=${r} (${n}d20, ${RPOOL_L[pool.r.slice(0,2)](n)}: ${rs.map((v,i)=>(dr.has(i)?'~':'')+v).join(', ')})`,modo:'n'}}
 const a=dR(20);
 if(modo!='v'&&modo!='d')return {r:a,mx:a,un:true,txt:'d20='+a,modo:'n'};
 const b=dR(20),r=modo=='v'?Math.max(a,b):Math.min(a,b);
 return {r,mx:r,un:true,txt:`d20=${r} (${RMODO_L[modo]}: ${a}, ${b})`,modo}}
/* o = extras vindos da janela de modificadores: {modo:'n'|'v'|'d', bonus:'+2' | '-1' | '+1d4', obs:'texto'} (tudo opcional) */
function rmExtra(o){if(!o||!o.bonus)return null;const x=rolar(o.bonus,1,o.max);return {tot:x.tot,det:x.det.replace(/-/g,'−'),f:o.bonus.replace(/-/g,'−')}}
function teste(titulo,mod,extra,o){const x=d20(rmodo(o&&o.modo),o&&o.pool,o&&o.max),r=x.r,e=rmExtra(o);
 logRoll(titulo,`${x.f||'1d20'}${mod?sgn(mod):''}${e?e.f:''}`,x.txt+(e?' · mod. '+e.det:'')+(o&&o.obs?' · '+o.obs:'')+(extra?' · '+extra:''),r+mod+(e?e.tot:0),x.mx==20?'crit':x.un&&r==1?'fail':'')}
const lastAtq={};
function atacar(f,D,id,o){const w=D.atq.find(x=>x.id==id);if(!w)return;
 if(w.bloq){logRoll('Ataque: '+w.n,'—','⚠️ A Espada-Deus só pode ser usada por quem tem 15 níveis em classes com Luta como perícia inicial: o ataque erra automaticamente.',0,'fail');return}
 const x=d20(rmodo(o&&o.modo),o&&o.pool,o&&o.max),r=x.r,crit=x.mx>=w.critA,e=rmExtra(o);lastAtq[id]=crit;
 const mu=window.armMunicao?armMunicao.gasta(f,w):'';
 logRoll('Ataque: '+w.n,`${x.f||'1d20'}${sgn(w.bAtq)}${e?e.f:''}`,`${x.txt}${crit?' · ameaça '+w.critA+'+':''}${e?' · mod. '+e.det:''}${o&&o.obs?' · '+o.obs:''}${mu?' · '+mu:''}`,r+w.bAtq+(e?e.tot:0),crit?'crit':x.un&&r==1?'fail':'');
 if(mu&&typeof render=='function')render()}
function dano(f,D,id,crit,o){const w=D.atq.find(x=>x.id==id);if(!w||!w.dano)return toast('Esta arma não tem dano definido');
 let x=rolar(w.danoF,crit?w.critM:1,o&&o.max,o&&o.rr),rp='';const e=rmExtra(o);   /* dados extras da janela NÃO multiplicam no crítico */
 if(o&&o.rep&&o.rep.n>1){const L=[x],mx=o.rep.r=='maior';for(let i=1;i<Math.min(10,o.rep.n);i++)L.push(rolar(w.danoF,crit?w.critM:1,o&&o.max,o&&o.rr));   /* rolar o dano várias vezes e ficar com o maior / menor total */
  x=L.reduce((a,b)=>(mx?b.tot>a.tot:b.tot<a.tot)?b:a);rp=` · ${mx?'maior':'menor'} de ${L.length} rolagens: ${L.map(y=>y.tot).join(', ')}`}
 const X=(String((o&&o.xd)||'').match(new RegExp('[+-]\\d*d\\d+'+DADO_SUF,'gi'))||[]).map(t=>({neg:t[0]=='-',r:rolar(t.slice(1),crit?w.critM:1,o&&o.max)}));   /* dados marcados “×crítico” */
 const XE=(w.xd||[]).map(x=>({x,r:rolar(x.d,crit&&x.mult?w.critM:1,o&&o.max)}));X.push(...XE.map(y=>({neg:false,r:y.r})));
 const xt=X.reduce((a,y)=>a+(y.neg?-1:1)*y.r.tot,0),xdet=X.map(y=>(y.neg?' − ':' + ')+y.r.det).join('');
 logRoll((crit?'Dano crítico: ':'Dano: ')+w.n,w.danoF+((o&&o.xd)||'')+XE.map(y=>'+'+y.x.d).join('')+(crit?` (dados ×${w.critM})`:'')+(e?e.f:''),x.det+xdet+(o&&o.max?' (máximo)':'')+rp+(e?' · mod. '+e.det:'')+(o&&o.obs?' · '+o.obs:'')+(w.tdano&&w.tdano!='—'?' · '+w.tdano:'')+(w.ignRD?' · ignora RD':'')+(crit&&w.critImune?' · crítico afeta até imunes':''),Math.max(0,x.tot+xt+(e?e.tot:0)),crit?'crit':'')}


/* Ataque desarmado: padrão do livro + o que a ficha tiver editado (f.desarm) */
function desarmado(f){return {n:'Desarmado',atq:'luta',dano:'1d3',critA:20,critM:2,alc:'—',tdano:'Impacto',datr:'for',ba:0,bd:0,d:'',...f.desarm,...(typeof BRB=='object'&&BRB.briga(f)&&(!f.desarm||!f.desarm.dano||f.desarm.dano=='1d3')?{dano:BRB.briga(f)}:{}),...(typeof LUT=='object'&&LUT.briga(f)&&(!f.desarm||!f.desarm.dano||f.desarm.dano=='1d3')?{dano:LUT.briga(f)}:{}),id:'des',des:true}}
