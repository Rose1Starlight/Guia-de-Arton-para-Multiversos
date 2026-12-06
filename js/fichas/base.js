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
const PTIPO={ability:'Habilidades de classe',classe:'Poderes de classe',escolha:'Escolhas de classe',racial:'Poderes raciais',origem:'Poderes de origem',geral:'Poderes gerais',concedido:'Poderes concedidos',grupo:'Poderes de grupo',custom:'Personalizados'};
const EFALVO=[['per','Todas as perícias'],['atk','Testes de ataque (Luta/Pontaria)'],['dano','Dano das armas'],['def','Defesa'],['res','Resistências (Fort/Refl/Vont)'],['pv','PV máximo'],['pm','PM máximo'],['cd','CD de habilidades e magias'],['carga','Limite de carga'],['rd','Redução de dano (RD)'],['desl','Deslocamento (m)'],...ATR.map(a=>['atr:'+a[0],'Atributo '+a[1]]),...PER.map(p=>['sk:'+p[0],'Perícia: '+p[1]])];

/* ---------- catálogo (poderes, magias, classes, raças do compêndio do Foundry) ---------- */
const CAT=()=>CATALOGO;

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
  const fam=t.match(/^(Qareen|Moreau)\s+(da|das|do|dos)\b/);if(fam)out.push(fam[1])});
 return out}
const sTem=(s,v)=>{v=norm(v||'');return sToks(s).some(t=>norm(t)==v)};
function sOpcoes(lista){
 const m=new Map();
 lista.forEach(p=>sToks(p.s).forEach(t=>{const k=norm(t);if(!m.has(k))m.set(k,t)}));
 return[...m.values()].sort((a,b)=>a.localeCompare(b,'pt',AZO))}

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
 w:{src:'',dano:'1d8',critA:20,critM:2,atq:'luta',datr:'for',ba:0,bd:0,mods:[],rd:0,mult:1,def:15,n:1},
 m:{src:'',ci:1,base:'',nome:'',dano:'',ap:{},mods:[],half:false,ritual:false,limExtra:0,flat:0,extra:'',rodadas:1},
 log:[]});

/* estado das regras opcionais por ficha (ver js/regras.js) */
const RX0=()=>({idade:'jovem',comp:'',super:false,idc:[],obj:{t:'',txt:'',ben:false,pen:false,ok:false},papel:'',les:0,mb:{v:0,t:0}});

/* ---------- ficha em branco ---------- */
function blank(){return{id:uid(),pasta:'',nome:'Novo personagem',jog:'',raca:'',origem:'',div:'',tam:'med',xp:0,
 classes:[{n:'',niv:1,pv:0,pm:0}],
 attr:Object.fromEntries(ATR.map(a=>[a[0],{b:0,r:0,t:0}])),
 pv:{v:0,t:0,max:0},pm:{v:0,t:0,max:0},def:{atr:'des',o:0},desl:9,
 img:'',imgPos:{x:50,y:50},calc:CALC0(),per:{},fav:{},inv:[],din:{tp:0,to:0,ts:0,tc:0},pod:[],mag:[],parc:[],ef:[],hist:[],rx:RX0(),
 rd:{v:0,t:''},macros:[],bio:{apar:'',pers:'',hist:'',obj:'',notas:''},prof:{armas:[],arm:[]},idiomas:'',tracos:'',
 aj:{auto:true,showR:true,showT:false,platina:false,meioDef:false,manual:false,pvNivel:0,pmNivel:0,pvBonus:0,pmBonus:0,cargaBase:10,cdAtr:'int'}}}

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
 if(typeof nvAposSalvar=='function')nvAposSalvar()}
addEventListener('pagehide',saveNow);
const cur=()=>FX.fichas.find(f=>f.id==FX.ativa)||null;
function novaFicha(f0,pasta){const f=f0||blank();if(pasta!==undefined)f.pasta=pasta;FX.fichas.push(f);FX.ativa=f.id;save();if(view=='fichas')renderFichas();return f}

/* ---------- efeitos ativos → somas por alvo ---------- */
function efSoma(f){const E={};f.ef.forEach(e=>{if(e.on)E[e.alvo]=(E[e.alvo]||0)+num(e.v)});
 if(typeof fontes=='function'){let B=null;fontes(f).forEach(({t,o})=>{if(!o.au||!o.au.length||!autAtivo(t,o))return;B=B||efBase(f);o.au.forEach(e=>{E[e.alvo]=(E[e.alvo]||0)+efVal(f,e.v,B)})})}if(typeof rxEfeitos=='function')rxEfeitos(f,E);return E}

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
 return it}
function addInv(f,i,q){let it=f.inv.find(x=>x.k==key(i));if(it){it.q+=q;return it}it=novoItem(i);it.q=q;f.inv.push(it);return it}
function autoEquipar(f,items){for(const it of items){
 if(it.tipo=='armadura'&&!f.inv.some(x=>x.eq&&x.tipo=='armadura'))it.eq=true;
 if(it.tipo=='escudo'&&!f.inv.some(x=>x.eq&&x.tipo=='escudo'))it.eq=true;
 if(it.tipo=='arma'&&f.inv.filter(x=>x.eq&&x.tipo=='arma').length<2)it.eq=true}}
function comprar(){
 const f=FX.fichas.find(x=>x.id==buyerId);if(!f)return toast('Escolha uma ficha para receber a compra');
 const c=calc();if(!c.L.length)return;const nd=spendC(f.din,Math.round(c.tot*10));if(!nd)return toast('Saldo insuficiente');
 f.din=nd;const novos=c.L.map(l=>addInv(f,l.i,l.q));if(autoEquip)autoEquipar(f,novos);
 f.hist.unshift({t:Date.now(),itens:c.L.map(l=>({k:l.k,n:l.i.n,q:l.q,tot:l.tot})),sub:c.sub,d:c.d,a:c.a,total:c.tot});f.hist.length=Math.min(f.hist.length,60);
 cart={};gadj={d:{u:'%',v:''},a:{u:'%',v:''}};$('gdv').value=$('gav').value='';save();drawCart();
 toast(`Enviado para ${f.nome||'a ficha'}: − ${T(c.tot)}`);if(view=='fichas')renderFichas()}
function estornar(f){const h=f.hist.shift();if(!h)return;
 h.itens.forEach(x=>{const it=f.inv.find(i=>i.k==x.k);if(it){it.q-=x.q;if(it.q<=0)f.inv.splice(f.inv.indexOf(it),1)}});
 f.din=addC(f.din,Math.round(h.total*10));save();renderFichas();toast('Compra estornada: + '+T(h.total))}

/* ---------- cálculo derivado (espelha o sistema do Foundry) ---------- */
const skillList=f=>[...PER.map(p=>({k:p[0],l:p[1],at:p[2],fl:p[3]})),...Object.entries(f.per).filter(([k,v])=>v.custom).map(([k,v])=>({k,l:v.n||'Perícia',at:v.at0||'int',fl:'',custom:true}))].sort((a,b)=>AZ(a.l,b.l));
function derive(f){
 const E=efSoma(f),A=f.aj;
 const nivel=f.classes.reduce((a,c)=>a+(+c.niv||0),0),meio=Math.floor(nivel/2),treino=nivel>14?6:nivel>6?4:2;
 const atr={};ATR.forEach(([k])=>{const a=f.attr[k];atr[k]=num(a.b)+num(a.r)+num(a.t)+(E['atr:'+k]||0)});
 let pv=0,pm=0;
 f.classes.forEach((c,ci)=>{for(let i=1;i<=(+c.niv||0);i++){pv+=Math.max((ci==0&&i==1?4:1)*num(c.pv)+num(A.pvNivel)+atr.con,1);pm+=num(c.pm)+num(A.pmNivel)}});
 const pvMax=A.manual?num(f.pv.max):Math.floor(pv+num(A.pvBonus)+(E.pv||0)),pmMax=A.manual?num(f.pm.max):Math.floor(pm+num(A.pmBonus)+(E.pm||0));
 const arm=f.inv.find(i=>i.eq&&i.tipo=='armadura'),esc=f.inv.find(i=>i.eq&&i.tipo=='escudo');
 const defAtr=f.def.atr?(arm&&arm.pesada?0:atr[f.def.atr]):0;
 const def=10+(A.meioDef?meio:0)+defAtr+(arm?num(arm.def):0)+(esc?num(esc.def):0)+num(f.def.o)+(E.def||0);
 const pda=(arm?num(arm.pen):0)+(esc?num(esc.pen):0);
 // Sem proficiência com a armadura/escudo equipado, a penalidade vale para TODAS as perícias (e ataques); com proficiência, só para as perícias marcadas com “pda”.
 const PR=(f.prof&&f.prof.arm)||[],semProf=[];
 if(arm&&!PR.includes(arm.pesada?'pes':'lev'))semProf.push({it:arm,tipo:arm.pesada?'armadura pesada':'armadura leve',k:arm.pesada?'pes':'lev'});
 if(esc&&!PR.includes('esc'))semProf.push({it:esc,tipo:'escudo',k:'esc'});
 const pdaAll=semProf.reduce((a,x)=>a+num(x.it.pen),0);
 const sk={};let trein=0;
 skillList(f).forEach(s=>{const st=f.per[s.k]||{},at=st.at||s.at;const ax=Array.isArray(st.ax)?st.ax.filter(k=>k in atr&&k!=at):[];let t=meio+atr[at]+ax.reduce((a,k)=>a+atr[k],0)+(st.tr?treino:0)+num(st.o)+(E.per||0)+(E['sk:'+s.k]||0);
  if(s.fl.includes('a'))t+=pda;else t+=pdaAll;if(s.fl.includes('s'))t+=TAMMOD[typeof rxTam=='function'?rxTam(f):f.tam]||0;
  if(s.k=='luta'||s.k=='pont')t+=E.atk||0;if(s.k=='fort'||s.k=='refl'||s.k=='vont')t+=E.res||0;
  sk[s.k]={tot:t,at,ax,tr:!!st.tr};if(st.tr)trein++});
 const vFor=atr.for,limite=num(A.cargaBase)+(vFor>0?vFor*2:vFor)+(E.carga||0),max=limite*2;
 const peso=Math.round(f.inv.reduce((a,i)=>a+(i.car?num(i.q)*num(i.esp):0),0)*100)/100;
 const carga={v:peso,limit:limite,max,pct:clamp(peso*100/(max||1),0,100),sob:peso>limite,acima:peso>max};
 const cd=10+meio+atr[A.cdAtr||'int']+(E.cd||0),rd=Math.max(0,num(f.rd&&f.rd.v)+(E.rd||0));
 const atq=[{id:'des',n:'Desarmado',sk:'luta',dano:'1d3',critA:20,critM:2,tdano:'Impacto',datr:'for',ba:0,bd:0,des:true},...f.inv.filter(i=>i.tipo=='arma'&&i.eq)].map(w=>{
  const sk0=w.sk||w.atq||'luta';const lv=typeof rxLeve=='function'?rxLeve(w,sk0,atr):0,datr=lv&&rxOn('leves')?'des':w.datr;const bonusD=(datr?atr[datr]:0)+num(w.bd)+(E.dano||0);
  const fp=[];if(datr&&atr[datr])fp.push([ATRN[datr][2],atr[datr]]);if(num(w.bd))fp.push(['bônus da arma',num(w.bd)]);if(E.dano)fp.push(['efeitos',E.dano]);
  return {id:w.id,n:w.n,sk:sk0,bAtq:sk[sk0].tot+num(w.ba)+lv,flat:bonusD,fp,dano:w.dano||'',danoF:w.dano?w.dano+(bonusD?(bonusD>0?'+':'')+bonusD:''):'',critA:w.critA||20,critM:w.critM||2,tdano:w.tdano||'',alc:w.alc||'—'}});
 const xpA=XPT(nivel),xpN=XPT(nivel+1);
 return {E,nivel,meio,treino,atr,rd,pvMax,pmMax,def,pda,pdaAll,semProf,sk,carga,cd,atq,trein,arm,esc,wallet:walletC(f.din),xpA,xpN,xpPct:nivel>=20?100:clamp((num(f.xp)-xpA)*100/(xpN-xpA||1),0,100)}}

/* ---------- rolagens ---------- */
const ROLLS=[];
function rolar(expr,mult){let tot=0,det=[],first=true;
 String(expr).replace(/\s+/g,'').replace(/([+-]?)(\d*)d(\d+)|([+-]?\d+)/g,(m,s,n,fc,k)=>{
  if(fc){let nn=(+n||1);if(first&&mult>1){nn*=mult}first=false;const sg1=s=='-'?-1:1,rs=Array.from({length:nn},()=>1+Math.floor(Math.random()*fc));tot+=sg1*rs.reduce((a,b)=>a+b,0);det.push((sg1<0?'−':'')+nn+'d'+fc+'['+rs.join(',')+']')}
  else{tot+=+k;det.push(k)}return m});
 return {tot,det:det.join(' ')}}
function logRoll(titulo,formula,detalhe,total,cls){ROLLS.unshift({titulo,formula,detalhe,total,cls,h:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})});ROLLS.length=Math.min(ROLLS.length,40);
 const r=$('rolls');if(r)r.innerHTML=rollsHTML();toast(`${titulo}: ${total}`)}
const rollsHTML=()=>ROLLS.map(r=>`<div class="rl ${r.cls||''}"><b>${esc(r.titulo)}</b><span class="r">${r.total}</span><small>${esc(r.formula)} · ${esc(r.detalhe)} · ${r.h}</small></div>`).join('')||'<p class="dica">Clique num atributo, perícia ou ataque para rolar.</p>';
/* --- modo de rolagem: n=normal · v=vantagem (2d20, fica o maior) · d=desvantagem (2d20, fica o menor).
   Shift+clique força vantagem; Alt ou Ctrl+clique força desvantagem. --- */
const RM={m:(()=>{try{const v=localStorage.getItem('arton_rmodo');return v=='v'||v=='d'?v:'n'}catch(e){return 'n'}})()};
let LASTEV={s:false,a:false};
document.addEventListener('click',e=>{LASTEV={s:e.shiftKey,a:e.altKey||e.ctrlKey||e.metaKey}},true);
const rmodo=(forca)=>forca&&forca!='auto'?forca:LASTEV.s?'v':LASTEV.a?'d':RM.m;
const RMODO_L={n:'',v:'vantagem',d:'desvantagem'};
/* rola 1d20 respeitando o modo; devolve {r, txt} — txt já pronto para o detalhe */
function d20(modo){const a=1+Math.floor(Math.random()*20);
 if(modo!='v'&&modo!='d')return {r:a,txt:'d20='+a,modo:'n'};
 const b=1+Math.floor(Math.random()*20),r=modo=='v'?Math.max(a,b):Math.min(a,b);
 return {r,txt:`d20=${r} (${RMODO_L[modo]}: ${a}, ${b})`,modo}}
function teste(titulo,mod,extra){const x=d20(rmodo()),r=x.r;logRoll(titulo,`1d20${mod?sgn(mod):''}`,x.txt+(extra?' · '+extra:''),r+mod,r==20?'crit':r==1?'fail':'')}
const lastAtq={};
function atacar(f,D,id){const w=D.atq.find(x=>x.id==id);if(!w)return;const x=d20(rmodo()),r=x.r,crit=r>=w.critA;lastAtq[id]=crit;
 logRoll('Ataque: '+w.n,`1d20${sgn(w.bAtq)}`,`${x.txt}${crit?' · ameaça '+w.critA+'+':''}`,r+w.bAtq,crit?'crit':r==1?'fail':'')}
function dano(f,D,id,crit){const w=D.atq.find(x=>x.id==id);if(!w||!w.dano)return toast('Esta arma não tem dano definido');
 const x=rolar(w.danoF,crit?w.critM:1);logRoll((crit?'Dano crítico: ':'Dano: ')+w.n,w.danoF+(crit?` (dados ×${w.critM})`:''),x.det+(w.tdano&&w.tdano!='—'?' · '+w.tdano:''),Math.max(0,x.tot),crit?'crit':'')}

