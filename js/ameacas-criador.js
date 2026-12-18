/* =====================================================================
   🛠️ CRIADOR DE AMEAÇAS — implementa o "Capítulo 2: Regras Avançadas de Ameaças" (Ameaças de Arton, pp. 374–389)
   • Nova ameaça passo a passo (Passos 0–7 do Manual de Criação de Ameaças) com a Tabela 2-3 (Solo/Lacaio/Especial),
     Tabela 2-2 (deslocamentos), 2-1 (armas naturais) e 2-4 (atributos). Ajuste de ±2 ND por estatística, dano médio
     distribuído entre os ataques (uma linha pode juntar vários golpes com dados e pesos próprios, ex.: mordida + 2 garras), CD, perícias, tesouro (CD de extração = 15 + ND), avisos de equilíbrio.
   • Modificar criatura existente (mantém as diferenças em relação à tabela) e Criar bando (ND, tamanho, dano ×2/×4/×6).
   • Editor de ficha em texto, exportar/importar JSON, duplicar/excluir.
   • As ameaças criadas entram em AMF (lv "Minhas Ameaças", cust:1, ids 9001+) → aparecem na aba 🐉 Ameaças e no VTT.
   Dados ficam no navegador (localStorage: arton_ameacas_custom). Carrega DEPOIS de ameacas-aba.js e das fichas.
   ===================================================================== */
(function(){
if(typeof AMF=='undefined')return;
const KEY='arton_ameacas_custom',DKEY='arton_ameacas_rascunho',LV='Minhas Ameaças';
if(typeof AMLV!='undefined')AMLV[LV]='MEU';

/* ---------- Tabela 2-3 (valor de ataque, dano médio, Defesa, Res. forte, média, fraca, PV, CD) ---------- */
const NDS=['1/4','1/2','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','S','S+'];
const T={
Solo:[[6,8,11,3,0,-2,7,12],[7,10,14,6,3,-1,15,13],[9,15,16,11,5,0,35,14],[12,18,19,13,7,2,70,16],[14,21,21,15,9,3,105,17],[16,24,23,16,10,4,140,18],[17,40,24,17,11,5,200,20],[20,56,27,18,12,6,240,22],[24,62,31,20,14,7,280,24],[26,68,33,21,15,8,320,26],[27,74,34,21,15,9,360,28],[29,80,36,22,16,10,400,30],[34,130,41,24,18,11,550,31],[36,144,43,26,20,12,600,33],[37,158,44,26,20,13,650,35],[39,172,46,28,22,14,700,38],[43,186,50,28,22,15,750,40],[46,200,53,30,24,16,800,42],[47,270,54,30,24,17,1020,44],[49,288,56,32,26,18,1080,47],[52,306,59,32,26,19,1140,47],[54,324,61,34,28,20,1200,49],[58,360,65,36,30,22,2500,51],[65,500,70,38,33,25,4000,55]],
Lacaio:[[7,9,10,2,0,-1,4,12],[9,11,13,5,3,0,6,13],[11,17,15,10,5,1,9,14],[14,21,18,12,7,3,14,16],[16,24,20,14,9,4,21,17],[17,32,22,15,10,5,28,18],[20,56,23,16,11,6,40,20],[24,62,26,17,12,7,48,22],[26,68,30,19,14,8,56,24],[27,74,32,20,15,9,64,26],[29,80,33,20,15,10,72,28],[34,105,35,21,16,11,80,30],[36,144,40,23,18,12,110,31],[37,158,42,25,20,13,120,33],[39,172,43,25,20,14,130,35],[43,186,45,27,22,15,140,38],[46,200,49,27,22,16,150,40],[47,235,52,29,24,17,160,42],[49,288,53,29,24,18,204,44],[52,306,55,31,26,19,216,47],[54,324,58,31,26,20,228,47],[56,344,60,33,28,21,240,49],[60,385,64,35,30,23,500,51],[67,540,69,37,33,26,800,55]],
Especial:[[4,8,11,3,0,-2,5,14],[5,10,12,6,3,-1,11,15],[7,15,14,11,5,0,25,16],[10,18,17,13,7,2,49,18],[12,21,19,15,9,3,74,19],[14,24,21,16,10,4,98,20],[15,40,22,17,11,5,140,22],[18,56,25,18,12,6,168,24],[22,62,29,20,14,7,196,26],[24,68,31,21,15,8,224,28],[25,74,32,21,15,9,252,30],[27,80,34,22,16,10,280,32],[32,130,39,24,18,11,385,33],[34,144,41,26,20,12,420,35],[35,158,42,26,20,13,455,37],[37,172,44,28,22,14,490,40],[41,186,48,28,22,15,525,42],[44,200,51,30,24,16,560,44],[45,270,52,30,24,17,714,46],[47,288,54,32,26,18,756,49],[50,306,57,32,26,19,798,49],[52,324,59,34,28,20,840,51],[55,360,63,36,30,22,1750,55],[60,500,67,38,33,25,2800,60]]};
const ROLES={Solo:'Solo — equilibrada; luta sozinha ou lidera lacaios',Lacaio:'Lacaio — ataque e dano altos, defesa e PV baixos; usada em grupo',Especial:'Especial — ataque/Defesa menores, CD alta, mais habilidades'};
const PAT=['Iniciante','Veterano','Campeão','Lenda','Lenda+ (S/S+)'];
const SIZES=['Minúsculo','Pequeno','Médio','Grande','Enorme','Colossal'];
const TIPOS=['Animal','Construto','Espírito','Humanoide','Monstro','Morto-vivo'];
const FUNCS={Combatente:['Solo','Eficiente em causar e resistir a dano (urso, mercenário).'],Conjurador:['Especial','Magias/habilidades especiais; ataque e dano baixos, efeitos em área e condições.'],Trapaceiro:['Especial','Confunde e prejudica; usa o ambiente ou é uma ameaça social.'],Assecla:['Lacaio','Simples, em grande quantidade; poucos PV, ataque e dano altos.'],'Capitão':['Solo','Lidera asseclas; dá bônus a eles ou controla o campo.'],'Chefão':['Solo','Enfrenta o grupo sozinho; vários ataques/efeitos em área, tema próprio.']};
const NAT={Cascos:'impacto',Cauda:'impacto',Chifres:'perfuração',Ferrão:'perfuração',Garra:'corte',Marrada:'impacto',Mordida:'perfuração',Pancada:'impacto',Pinça:'corte',Presas:'perfuração',Tentáculo:'impacto',Tromba:'impacto'};
const ARM={Adaga:['1d4','perfuração',19,2],'Espada curta':['1d6','perfuração',19,2],'Espada longa':['1d8','corte',19,2],Cimitarra:['1d6','corte',18,2],Montante:['2d6','corte',19,2],'Machado de batalha':['1d8','corte',20,3],'Martelo de guerra':['1d8','impacto',20,3],Lança:['1d6','perfuração',20,2],Tacape:['1d6','impacto',20,2],Clava:['1d6','impacto',20,2],'Arco curto':['1d6','perfuração',20,3],'Arco longo':['1d8','perfuração',20,3],'Besta leve':['1d8','perfuração',19,2],Funda:['1d4','impacto',20,2]};
const STEPS=['1d2','1d3','1d4','1d6','1d8','1d10','1d12','2d6','3d6','4d6'];
const SZP={Minúsculo:-1,Pequeno:0,Médio:0,Grande:1,Enorme:1,Colossal:2};
const SK={Acrobacia:'des',Adestramento:'car',Atletismo:'for',Atuação:'car',Cavalgar:'des',Conhecimento:'int',Cura:'sab',Diplomacia:'car',Enganação:'car',Furtividade:'des',Guerra:'int',Intimidação:'car',Intuição:'sab',Investigação:'int',Jogatina:'car',Ladinagem:'des',Misticismo:'int',Nobreza:'int',Ofício:'int',Pilotagem:'des',Religião:'sab',Sobrevivência:'sab'};
const AT=['for','des','con','int','sab','car'],ATN={for:'For',des:'Des',con:'Con',int:'Int',sab:'Sab',car:'Car'};
const PRE={Brutamontes:[5,0,5,-3,1,-1],'Ágil':[1,5,2,0,2,1],Conjurador:[-1,1,2,5,3,4],Equilibrado:[2,2,2,0,1,0],Fera:[4,2,4,-4,2,-2],Soldado:[4,2,3,0,1,1],Irracional:[4,-1,5,-5,1,0]};
const SENT=['visão no escuro','visão na penumbra','faro','percepção às cegas (curto)','percepção às cegas (médio)','sentido sísmico (curto)'];
const DEFS=['imunidade a acertos críticos','imunidade a veneno','imunidade a fogo','imunidade a frio','imunidade a medo','imunidade a atordoamento','imunidade a metabolismo','imunidade a magia','resistência a magia +5','resistência a fogo 10','resistência a frio 10','redução de dano 10','cura acelerada 10','vulnerabilidade a fogo','incorpóreo'];
const MOD=[ /* modelos de habilidade (texto original; {CD}, {ATQ}, {DANO}, {DANO2} são preenchidos pela ficha) */
['Sopro (Padrão)','A criatura expele energia em um cone de 6m, causando {DANO} pontos de dano de [tipo] (Ref CD {CD} reduz à metade). Depois de usar, não pode usar de novo por 1d4 rodadas.'],
['Aura Aterradora','Criaturas inimigas que comecem o turno em alcance curto ficam apavoradas por 1 rodada (Von CD {CD} evita; a criatura fica imune a esta aura pelo resto da cena).'],
['Veneno','Quando acerta um ataque, o alvo fica envenenado: perde {DANO2} PV no início de cada turno por 3 rodadas (Fort CD {CD} evita).'],
['Agarrar Aprimorado (Livre)','Quando acerta um ataque corpo a corpo, pode fazer a manobra agarrar contra o alvo (teste +{ATQ}).'],
['Explosão (Padrão)','Todas as criaturas em um raio de 6m sofrem {DANO} pontos de dano de [tipo] (Ref CD {CD} reduz à metade).'],
['Investida Brutal (Movimento)','Move-se até o dobro do deslocamento em linha reta e faz um ataque ao final; se acertar, o alvo é derrubado (Fort CD {CD} evita).'],
['Regeneração','No início de cada turno, a criatura recupera 10 PV. Dano de [tipo] suspende a regeneração por 1 rodada.'],
['Reação Defensiva (Reação)','Uma vez por rodada, quando é atingida por um ataque, reduz o dano à metade.'],
['Comando (Padrão)','Um aliado em alcance médio faz imediatamente um ataque ou se move; ele recebe +2 em testes de ataque até o fim do próximo turno.'],
['Maior que a Morte','Escreva aqui o texto oficial desta habilidade (Ameaças de Arton, Capítulo 1) — criaturas S e S+ a possuem.']];

/* ---------- utilitários ---------- */
const nm=s=>{const v=parseFloat(String(s==null?'':s).replace(/[–−]/g,'-').replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));return isFinite(v)?v:0};
const sg=n=>n<0?'–'+Math.abs(n):'+'+n;
const ng=n=>n<0?'–'+Math.abs(n):String(n);
const fmtN=n=>n>=1000?n.toLocaleString('pt-BR'):String(n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ndI=nd=>{const i=NDS.indexOf(String(nd));return i<0?5:i};
const shift=(nd,k)=>NDS[clamp(ndI(nd)+(+k||0),0,NDS.length-1)];
const lvl=nd=>nd==='S'||nd==='S+'?20:nd==='1/4'||nd==='1/2'?0:+nd||0;
const lvlN=nd=>nd==='1/4'?.25:nd==='1/2'?.5:lvl(nd);
const treino=nd=>lvl(nd)>=15?6:lvl(nd)>=7?4:2;
const pat=nd=>{const i=ndI(nd);return i<=5?0:i<=11?1:i<=17?2:i<=21?3:4};
const row=(rl,nd)=>T[rl||'Solo'][ndI(nd)];
const cat=v=>v<=-5?'Incapaz':v<=-3?'Incompetente':v<=-1?'Ineficaz':v<=1?'Mediano':v<=3?'Notável':v<=5?'Excelente':v<=7?'Extraordinário':'Excepcional';
const E=s=>typeof esc=='function'?esc(s==null?'':s):String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const nrm=s=>typeof norm=='function'?norm(s):String(s).toLowerCase();
const mt=v=>(v%1?String(v).replace('.',','):String(v))+'m';
const mq=v=>`${mt(v)} (${Math.round(v/1.5)}q)`;
const dados=s=>{const o=[];String(s||'').replace(/(\d+)d(\d+)/g,(m,n,f)=>{o.push({n:+n,f:+f});return m});return o};
const avgD=ds=>Math.floor((ds.reduce((a,d)=>a+d.n,0)+ds.reduce((a,d)=>a+d.n*d.f,0))/2);
const nextId=()=>Math.max(9000,...AMF.map(a=>+a.id||0))+1;

/* ---------- estado da ficha “passo a passo” ---------- */
const newW=()=>({n:'',conc:'',func:'Combatente',grupo:'Personalizadas',tipo:'Monstro',sub:'',tam:'Médio',rl:'Solo',
 ter:'Bípede',vel:'Normal',voo:'',esc:'',cav:'',nat:'',dsx:'',nd:'5',
 off:{df:0,pv:0,atk:0,dano:0,cd:0,fo:0,re:0,vo:0},ov:{df:'',pv:'',atk:'',dano:'',cd:'',fo:'',re:'',vo:''},res:{Fort:'F',Ref:'M',Von:'W'},usaPm:false,pmMan:'',
 atk:[{cat:'P',tipo:'Corpo a Corpo',nome:'Garra',qtd:1,arma:'n:Garra',passos:0,dado:'1d6',dtipo:'corte',extra:'',crit:20,mult:2,bonus:''}],
 hb:[],sn:'',dx:'',at:{for:2,des:2,con:2,int:0,sab:1,car:0},ini:{t:false,b:0},pc:{t:true,b:0},sk:[],eq:'',tsCat:'Padrão',tsObs:'',tsEsp:'',tsCd:true,passo:0});
const S={aberto:false,mode:'novo',W:newW(),E:null,M:{q:'',base:null,n:'',nd:'',rl:'',esc:false,tam:0,q2:'10',comp:''},edId:null,lib:'',libOn:false,step:0};
const PASSOS=['0 Conceito','1 Tipo e tamanho','2 ND','3 Combate','4 Ataques','5 Habilidades','6 Atributos e perícias','7 Equipamento e tesouro','✔ Revisar'];

/* ---------- cálculos ---------- */
function movStr(W){
 if(W.dsx)return W.dsx;const g=W.tam=='Minúsculo'||W.tam=='Pequeno'?'p':W.tam=='Médio'?'m':'g',vi={Lento:0,Normal:1,'Rápido':2};
 const TB={bip:{p:[4.5,6,9],m:[6,9,12],g:[9,12,15]},qua:{p:[6,9,12],m:[9,12,15],g:[12,15,18]},voo:{p:[12,15,18],m:[15,18,24],g:[18,24,36]},esc:[4.5,9,12],cav:[4.5,6,9],nat:[9,15,24]};
 const o=[];let temT=false;
 if(W.ter!='Nenhum'){temT=true;o.push(mq(TB[W.ter=='Bípede'?'bip':'qua'][g][vi[W.vel]??1]))}
 const out=(k,nome,arr)=>{if(!W[k])return;let v=arr[vi[W[k]]];if(temT)v=Math.max(1.5,v-3);o.push(`${nome} ${mq(v)}`)};
 out('voo','voo',TB.voo[g]);out('esc','escalada',TB.esc);out('cav','escavação',TB.cav);out('nat','natação',TB.nat);
 return o.join(', ')}
function dadoBase(a,W){ /* natural/arma: dado de criatura Média + ajuste de tamanho; personalizada: o dado digitado vale como está (só os passos) */
 const cust=!(a.arma&&(a.arma.startsWith('n:')||a.arma.startsWith('w:')));
 let d=!cust&&a.arma.startsWith('n:')?'1d6':!cust?(ARM[a.arma.slice(2)]||['1d6'])[0]:(a.dado||'1d6');
 const i=STEPS.indexOf(d);if(i<0)return d;return STEPS[clamp(i+(cust?0:(SZP[W.tam]||0))+(+a.passos||0),0,STEPS.length-1)]}
function critTxt(a){const m=+a.crit||20,x=+a.mult||2;return m<20&&x>2?`${m}/x${x}`:m<20?String(m):x>2?'x'+x:''}
function calc(W){
 const rl=W.rl,nd=W.nd,o=W.off||{},ov=W.ov||{},C={};
 const R=k=>row(rl,shift(nd,o[k])),nu=(v,a)=>v===''||v==null||isNaN(+v)?a:+v;
 C.df=nu(ov.df,R('df')[2]);C.pv=nu(ov.pv,R('pv')[6]);C.atk=nu(ov.atk,R('atk')[0]);C.dano=nu(ov.dano,R('dano')[1]);C.cd=nu(ov.cd,R('cd')[7]);
 const sl={F:3,M:4,W:5};[['fo','Fort'],['re','Ref'],['vo','Von']].forEach(([k,r])=>{C[k]=nu(ov[k],row(rl,shift(nd,o[k]))[sl[W.res[r]]])});
 C.pm=W.usaPm?(W.pmMan!==''&&!isNaN(+W.pmMan)?+W.pmMan:Math.max(1,Math.ceil(3*lvlN(nd)))):0;
 C.half=Math.floor(lvl(nd)/2);C.tr=treino(nd);
 C.sk=(attr,t,b)=>C.half+(+W.at[attr]||0)+(t?C.tr:0)+(+b||0);
 C.ini=C.sk('des',W.ini.t,W.ini.b);C.pc=C.sk('sab',W.pc.t,W.pc.b);
 C.ds=movStr(W);
 /* ataques: Principal divide o dano médio; Importante usa o ND da ameaça (conta como habilidade); Complementar usa 2 níveis abaixo.
    Cada linha pode juntar VÁRIOS golpes (a própria linha + a.mais[]), ex.: mordida + 2 garras, cada um com seus dados.
    O dano médio é repartido entre os golpes pelo "peso" (padrão 1 = divisão igual; 1,5 = golpe 50% mais forte).
    Principal reparte entre todos os golpes de todas as linhas principais; Importante/Complementar, dentro da própria linha. */
 const pw=c=>{const v=parseFloat(String(c.peso==null?'':c.peso).replace(',','.'));return isFinite(v)&&v>0?v:1};
 const comps=a=>[a].concat(Array.isArray(a.mais)?a.mais:[]);
 const sumW=cs=>cs.reduce((s,c)=>s+(+c.qtd||1)*pw(c),0);
 const pAll=W.atk.filter(a=>a.cat=='P').flatMap(comps),wP=sumW(pAll)||1;
 const rC=row(rl,shift(nd,-2+(+o.atk||0))),rCd=row(rl,shift(nd,-2+(+o.dano||0)));
 C.lines=W.atk.map(a=>{
  const cs=comps(a),mod=a.cat=='C'?(nu(ov.atk,rC[0])):C.atk,tot=a.cat=='C'?rCd[1]:C.dano,wL=a.cat=='P'?wP:(sumW(cs)||1);
  const parts=cs.map(c=>{
   const q=+c.qtd||1,alvo=Math.ceil(tot*pw(c)/wL),dBase=dadoBase(c,W),ext=String(c.extra||'').split(',').map(s=>s.trim()).filter(Boolean);
   const ds=dados(dBase).concat(...ext.map(dados)),min=avgD(ds);let b=c.bonus!==''&&c.bonus!=null&&!isNaN(+c.bonus)?+c.bonus:alvo-min;
   const ct=critTxt(c),dt=(c.dtipo||'').trim(),nome=c.nome||'Ataque';
   const txt=`${nome}${q>1?' x'+q:''} ${sg(mod)} (${dBase}${b?(b<0?'–'+Math.abs(b):'+'+b):''}${dt?' '+dt:''}${ct?', '+ct:''}${ext.length?', mais '+ext.join(' e '):''})`;
   return{txt,nome,alvo,bonus:b,dBase,q,min,medio:min+b}});
  const j=parts.map(p=>p.txt),juntos=j.length>1?j.slice(0,-1).join(', ')+' e '+j[j.length-1]:j[0];
  return{txt:`${a.tipo} ${juntos}.`,parts,cat:a.cat,bonus:Math.min(...parts.map(p=>p.bonus)),medio:parts.reduce((s,p)=>s+p.q*p.medio,0)}});
 C.aq=C.lines.map(l=>l.txt);C.golP=pAll.reduce((s,c)=>s+(+c.qtd||1),0)||1;
 C.somaP=C.lines.filter(l=>l.cat=='P').reduce((s,l)=>s+l.medio,0);
 /* habilidades */
 const sub=t=>String(t||'').replace(/\{CD\}/g,C.cd).replace(/\{ATQ\}/g,C.atk+2).replace(/\{DANO\}/g,Math.max(1,Math.round(C.dano/3.5))+'d6').replace(/\{DANO2\}/g,Math.max(1,Math.round(C.dano/7))+'d6');
 C.hb=W.hb.filter(h=>h.nome).map(h=>[h.nome+(h.mag?' ⊙':'')+(h.custo?` (${h.custo})`:''),sub(h.texto)]);
 C.nHab=W.hb.filter(h=>h.nome).length+W.atk.filter(a=>a.cat=='I').length;
 /* perícias */
 C.skl=W.sk.map(s=>({n:s.n,v:C.sk(SK[s.n]||'int',s.t,s.b),nota:s.nota}));
 C.pe=C.skl.map(s=>`${s.n} ${sg(s.v)}${s.nota?` (${s.nota})`:''}`).join(', ');C.pe=C.pe?C.pe+'.':'';
 C.at=AT.map(k=>`${ATN[k]} ${ng(+W.at[k]||0)}`).join(', ');
 /* tesouro */
 const ex=W.tsEsp.trim();C.ts=W.tsCat=='Nenhum'&&!ex?'Nenhum.':`${W.tsCat}${W.tsObs?` (${W.tsObs})`:''}${ex?', '+ex+(W.tsCd?` (CD ${15+lvl(nd)} para extrair)`:''):''}.`;
 return C}
function build(W){
 const C=calc(W);
 return{id:W._id||0,n:W.n||'Nova ameaça',nd:String(W.nd),t:`${W.tipo}${W.sub?` (${W.sub})`:''} ${W.tam}`,g:W.grupo||'Personalizadas',p:0,lv:LV,cust:1,
  ini:sg(C.ini),pc:sg(C.pc),sn:W.sn,df:String(C.df),fo:sg(C.fo),re:sg(C.re),vo:sg(C.vo),dx:W.dx,pv:fmtN(C.pv),ds:C.ds,pm:C.pm?String(C.pm):'',
  aq:C.aq,hb:C.hb,at:C.at,pe:C.pe,eq:W.eq,ts:C.ts,rl:W.rl,rc:'livro',tg:[],desc:W.conc||'',_w:W}}

/* ---------- avisos de equilíbrio ---------- */
function checks(W){
 const C=calc(W),o=[],add=(l,t)=>o.push([l,t]);
 const f=FUNCS[W.func],soma=Object.values(W.off).reduce((a,b)=>a+(+b||0),0);
 if(!W.n.trim())add('warn','Dê um nome à ameaça.');
 const ter=W.ter!='Nenhum'&&!W.dsx;if(ter&&W.vel=='Lento')add('info','Deslocamento lento (abaixo de 6m pode deixar a ameaça fraca, mesmo no tamanho Médio).');
 if(/\d/.test(C.ds)){const mx=Math.max(...C.ds.replace(/,(?=\d)/g,'.').match(/\d+(?:\.\d+)?(?=m)/g).map(Number));if(mx>18)add('info','Deslocamento acima de 18m dá grande vantagem tática, sobretudo a ameaças com ataques à distância.')}
 if(soma!==0)add('info',`Os ajustes de ND somam ${soma>0?'+':''}${soma}. O manual recomenda compensar aumentos com reduções em outras estatísticas.`);
 const dif=Object.entries(W.off).filter(([k,v])=>Math.abs(+v)>2);if(dif.length)add('warn','Ajustes devem ficar entre −2 e +2 níveis de desafio.');
 const gol=W.atk.some(a=>a.cat=='P')?C.golP:0;
 if(gol>3&&W.func!='Chefão')add('warn',`${gol} ataques por rodada: evite mais de três (exceto chefões) para o combate não ficar lento.`);
 if(!W.atk.length&&W.func!='Conjurador')add('info','Sem ataques: o dano médio de referência ('+C.dano+') pode ser usado em habilidades.');
 C.lines.forEach((l,i)=>l.parts.forEach(p=>{if(p.bonus<0)add('warn',`Ataque ${i+1}${l.parts.length>1?` (${p.nome})`:''}: os dados já passam do dano médio (${p.alvo}). Reduza os passos de dado, os dados extras ou o peso do golpe.`)}));
 if(W.atk.some(a=>a.cat=='P')&&Math.abs(C.somaP-C.dano)>Math.max(3,C.dano*.08))add('info',`A soma do dano médio dos golpes principais (${C.somaP}) está longe do dano médio da tabela (${C.dano}). Confira bônus manuais e pesos.`);
 const p=pat(W.nd),n=C.nHab,mi=(W.rl=='Especial'?2:1)*(p+1),ma=(W.rl=='Especial'?3:2)*(p+1);
 add(n>=mi&&n<=ma?'ok':'info',`Habilidades: ${n} (recomendado ${mi}–${ma} para ${W.rl} de patamar ${PAT[p]}). Qualidade é melhor que quantidade.`);
 const at=W.hb.filter(h=>/\(/.test(h.custo||'')||/Padrão|Completa|Movimento|Livre|Reação/.test(h.custo||'')).length;
 if(at>4)add('info','Muitas habilidades ativadas dificultam o controle em mesa; equilibre com habilidades passivas.');
 if(C.pm)add('info','O manual recomenda evitar PM em ameaças (3 PM por ND, ou conforme a habilidade Magias). Prefira habilidades “1 vez por cena”.');
 if((W.nd=='S'||W.nd=='S+')&&!W.hb.some(h=>/maior que a morte/i.test(h.nome)))add('warn','Criaturas S e S+ possuem a habilidade Maior que a Morte (veja Capítulo 1). Use o modelo em Habilidades.');
 if(/armadura completa|escudo pesado/i.test(W.eq)&&(+W.off.df<0||C.df<row(W.rl,shift(W.nd,-1))[2]))add('warn','Equipamento pesado combina mal com Defesa baixa: o equipamento é cosmético, mas deve ser coerente com os números.');
 if(W.rl=='Lacaio'&&C.nHab>2*(p+1))add('info','Lacaios devem ser simples; considere reduzir as habilidades.');
 if(!W.hb.length&&!W.atk.some(a=>a.cat=='I'))add('info','Sem habilidades: pode ficar sem graça. Uma ou duas por patamar costumam bastar.');
 if(f&&f[0]!=W.rl)add('info',`Função “${W.func}” costuma ser papel ${f[0]} (você escolheu ${W.rl}; sem problema se for intencional).`);
 return o}

/* ---------- Modificar criatura / criar bando ---------- */
function xformAtq(line,dAtk,fn){ /* devolve {txt}; fn(avg,qty) decide novo dano médio por golpe (ou null=sem mudança) */
 return line.replace(/((?:[x×]\s*\d\s*)?)([+\-–−]\d+)(\s*\()([^)]*)\)/g,(m,qx,mod,pa,c)=>{
  const q=+(qx.match(/\d/)||[1])[0],nm2=sg(nm(mod)+dAtk),segs=c.split(','),mm=segs[0].match(/^(\s*)(\d+)d(\d+)(?:\s*([+\-–−])\s*(\d+))?/);
  if(!mm)return`${qx}${nm2}${pa}${c})`;
  const n=+mm[2],f=+mm[3],fl=mm[4]?(/[-–−]/.test(mm[4])?-1:1)*(+mm[5]):0,ds=[{n,f}];
  segs.slice(1).forEach(s=>{const x=s.match(/^\s*mais\s+(\d+)d(\d+)(.*)$/);if(x&&!/contra|quando|se /.test(x[3]))ds.push({n:+x[1],f:+x[2]})});
  const avg=avgD(ds)+fl,r=fn(avg,q,{n,f,fl,ds});if(!r)return`${qx}${nm2}${pa}${c})`;
  const rest=segs[0].slice(mm[0].length);
  segs[0]=`${mm[1]}${r.n}d${f}${r.fl?(r.fl<0?'–'+Math.abs(r.fl):'+'+r.fl):''}${rest}`;
  if(r.ex)for(let i=1;i<segs.length;i++)segs[i]=segs[i].replace(/(\d+)d(\d+)/,(z,a,b)=>r.ex*a+'d'+b);
  return`${qx}${nm2}${pa}${segs.join(',')})`})}
function scaleHb(txt,fn){return txt.replace(/(\d+)d(\d+)/g,(m,n,f)=>fn(+n)+'d'+f)}
function transforma(base,o){ /* o:{n,nd,rl,esc,bando,mult,tam,comp} */
 const brl=base.rl||'Solo',rl=o.rl||brl,bnd=String(base.nd),nd=String(o.nd||bnd),rb=row(brl,bnd),rn=row(rl,nd);
 const F=JSON.parse(JSON.stringify(base,(k,v)=>k=='_atq'||k=='_b'?undefined:v));
 const dDef=rn[2]-rb[2],dAtk=rn[0]-rb[0],dCd=rn[7]-rb[7];
 F.id=0;F.n=o.n||base.n+(o.bando?' (bando)':' (modificado)');F.nd=nd;F.rl=rl;F.lv=LV;F.cust=1;F.p=0;F.rc='livro';delete F._w;
 F.df=String(nm(base.df)+(rn[2]-rb[2]));
 const rs=[nm(base.fo),nm(base.re),nm(base.vo)],ord=[0,1,2].sort((a,b)=>rs[b]-rs[a]),out=[0,0,0];
 ord.forEach((i,p)=>{out[i]=rs[i]-rb[3+p]+rn[3+p]});F.fo=sg(out[0]);F.re=sg(out[1]);F.vo=sg(out[2]);
 F.pv=fmtN(Math.max(1,o.bando?rn[6]:Math.round(nm(base.pv)+(rn[6]-rb[6])))); /* bando: PV da tabela, como no exemplo do cardume (p. 389) */
 /* ataque e dano */
 const oldTot=Math.max(1,...((base.aq||[]).flatMap(l=>{const r=[];xformAtq(l,0,(a,q)=>{r.push(a*q);return null});return r})));
 const newTot=Math.max(1,rn[1]+(oldTot-rb[1])),fac=o.bando?o.mult:clamp(newTot/oldTot,.1,20);
 F.aq=(base.aq||[]).map(l=>{
  let t=xformAtq(l,dAtk,(avg,q,d)=>{
   if(o.bando){if(o.mult==1)return null;return{n:d.n*o.mult,fl:d.fl*o.mult,ex:o.mult}}
   const na=Math.max(1,Math.round(avg*fac)),mn=avgD(d.ds),fl=Math.max(0,na-mn);return{n:d.n,fl}});
  if(o.bando)t=t.replace(/^(Corpo a Corpo|À Distância)(?!\s*\[Bando\])/,'$1 [Bando]');return t});
 F.hb=(base.hb||[]).map(([t,x])=>{
  const adj=s=>String(s).replace(/(CD\s*)(\d+)/g,(m,a,b)=>a+(+b+dCd)).replace(/(teste\s*)([+\-–−]\d+)/g,(m,a,b)=>a+sg(nm(b)+dAtk));
  let tx=adj(x);const mag=/^Magias/.test(t)||/^•/.test(x);
  if(!mag&&(o.bando?o.mult>1:o.esc)&&/dano/.test(tx))tx=scaleHb(tx,n=>Math.max(1,Math.round(n*(o.bando?o.mult:fac))));
  return[adj(t),tx]});
 const ln=lvl(nd)-lvl(bnd),dP=Math.floor(lvl(nd)/2)-Math.floor(lvl(bnd)/2),dT=treino(nd)-treino(bnd);
 const sh=(s,d)=>String(s||'').replace(/([+\-–−])(\d+)/g,(m,a,b)=>sg(nm(a+b)+d));
 F.ini=base.ini?sh(base.ini,dP):base.ini;F.pc=base.pc?sh(base.pc,dP+dT):base.pc;F.pe=base.pe?sh(base.pe,dP+dT):base.pe;
 if(base.ts)F.ts=String(base.ts).replace(/CD\s*(\d+)(\s*para extrair)/g,(m,a,b)=>`CD ${15+lvl(nd)}${b}`);
 if(o.bando){F.tg=[...new Set([...(base.tg||[]),'Bando'])];const ti=SIZES.findIndex(s=>new RegExp(s+'\\s*$').test(base.t));
  if(ti>=0&&o.tam){const tj=clamp(ti+o.tam,0,5);F.t=base.t.replace(new RegExp(SIZES[ti]+'\\s*$'),SIZES[tj]);
   const SZF=[5,2,0,-2,-5,-10],dF=SZF[tj]-SZF[ti]; /* modificador de tamanho em Furtividade (Min +5, Peq +2, Méd 0, Gra −2, Enor −5, Col −10) */
   if(dF&&F.pe)F.pe=F.pe.replace(/(Furtividade\s+)([+\-–−]\d+)(\s*\(([^)]*)\))?/,(m,a,b,c,d)=>a+sg(nm(b)+dF)+(c?' ('+d.replace(/([+\-–−])(\d+)/g,(z,x,y)=>sg(nm(x+y)+dF))+')':''))}
  if(o.comp)F.desc=o.comp}
 F._nota=`Gerada a partir de “${base.n}” (ND ${bnd} ${brl}). Revise dano, habilidades e tesouro.`;
 return F}
const cmpTab=(base,o)=>{const brl=base.rl||'Solo',rl=o.rl||brl,rb=row(brl,String(base.nd)),rn=row(rl,String(o.nd||base.nd));
 return[['Defesa',base.df,nm(base.df)+rn[2]-rb[2]],['PV',base.pv,Math.round(nm(base.pv)+rn[6]-rb[6])],['Ataque (tabela)',rb[0],rn[0]],['Dano médio (tabela)',rb[1],rn[1]],['CD',rb[7],rn[7]],['Fort/Ref/Von (tabela)',`${rb[3]}/${rb[4]}/${rb[5]}`,`${rn[3]}/${rn[4]}/${rn[5]}`]]};

/* ---------- armazenamento ---------- */
const lista=()=>AMF.filter(a=>a.cust);
const salvaTodos=()=>{try{localStorage.setItem(KEY,JSON.stringify(lista(),(k,v)=>k=='_atq'||k=='_b'?undefined:v))}catch(e){if(typeof toast=='function')toast('Sem espaço para salvar no navegador.')}};
const invalida=()=>{try{AMXB=null}catch(e){}if(typeof amxRender=='function'&&document.body&&document.body.dataset.view=='ameacas')amxRender()};
try{(JSON.parse(localStorage.getItem(KEY)||'[]')||[]).forEach(a=>{if(a&&a.n&&!AMF.some(z=>z.id==a.id)){a.cust=1;a.lv=LV;AMF.push(a)}})}catch(e){}
function grava(F){
 F=JSON.parse(JSON.stringify(F));F.cust=1;F.lv=LV;F.p=0;delete F._nota;
 if(!F.id||!AMF.some(a=>a.id==F.id)){F.id=F.id&&!AMF.some(a=>a.id==F.id)?F.id:nextId();AMF.push(F)}
 else{const i=AMF.findIndex(a=>a.id==F.id);AMF[i]=F}
 salvaTodos();invalida();return F}

/* ---------- interface ---------- */
const $a=id=>document.getElementById(id);
const root=()=>$a('acrc');
const getP=(o,p)=>p.split('.').reduce((x,k)=>x==null?x:x[k],o);
function setP(o,p,v){const ks=p.split('.');let x=o;for(let i=0;i<ks.length-1;i++)x=x[ks[i]];x[ks[ks.length-1]]=v}
const inp=(k,v,o={})=>`<input data-k="${k}" value="${E(v)}"${o.ph?` placeholder="${E(o.ph)}"`:''}${o.type?` type="${o.type}"`:''}${o.step?` step="${o.step}"`:''}${o.re?' data-re="1"':''}${o.list?` list="${o.list}"`:''}${o.w?` style="width:${o.w}"`:''}${o.min!=null?` min="${o.min}"`:''}>`;
const sel=(k,v,ops,o={})=>`<select data-k="${k}"${o.re?' data-re="1"':''}${o.w?` style="width:${o.w}"`:''}>${ops.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${E(a)}"${String(a)===String(v)?' selected':''}>${E(b)}</option>`}).join('')}</select>`;
const chk=(k,v,l,o={})=>`<label class="acr-ck"><input type="checkbox" data-k="${k}"${v?' checked':''}${o.re?' data-re="1"':''}> ${l}</label>`;
const fl=(l,h,hint)=>`<div class="acr-f"><label>${l}</label>${h}${hint?`<small>${hint}</small>`:''}</div>`;
const ndOps=()=>NDS.map(n=>[n,`ND ${n} — ${PAT[pat(n)]}`]);
const offOps=[[-2,'−2 ND'],[-1,'−1 ND'],[0,'padrão'],[1,'+1 ND'],[2,'+2 ND']];
const R=()=>S.mode=='novo'?S.W:S.E;

const NEWC=()=>({nome:'Garra',qtd:2,arma:'n:Garra',passos:0,dado:'1d6',dtipo:'corte',extra:'',crit:20,mult:2,bonus:'',peso:1});
function compHtml(P,a,head){ /* campos de UM golpe; P = "atk.0" (golpe principal da linha) ou "atk.0.mais.1" (golpe adicional) */
 const k=n=>`W:${P}.${n}`;
 return`<div class="acr-g">${head}${fl('Golpes',inp(k('qtd'),a.qtd,{type:'number',min:1,w:'70px'}))}${fl('Peso do dano',inp(k('peso'),a.peso==null?1:a.peso,{type:'number',min:0.1,step:'0.1',w:'80px'}),'1 = divisão igual')}</div>
   <div class="acr-g">${fl('Arma',sel(k('arma'),a.arma,[['custom','Personalizada'],...Object.keys(NAT).map(n=>['n:'+n,'Natural: '+n]),...Object.keys(ARM).map(n=>['w:'+n,'Arma: '+n])],{re:1}))}${fl('Nome no ataque',inp(k('nome'),a.nome,{list:'acr-nat'}))}${fl('Tipo de dano',inp(k('dtipo'),a.dtipo))}</div>
   <div class="acr-g">${a.arma=='custom'?fl('Dado base',inp(k('dado'),a.dado,{w:'90px'})):''}${fl('Passos de dado',sel(k('passos'),a.passos,[[-2,'−2'],[-1,'−1'],[0,'0'],[1,'+1'],[2,'+2'],[3,'+3']],{w:'80px'}),'Armas naturais: Min −1, Grande/Enorme +1, Colossal +2 (automático).')}${fl('Dados extras',inp(k('extra'),a.extra,{ph:'1d8 ácido, 1d6 fogo'}))}</div>
   <div class="acr-g">${fl('Margem',sel(k('crit'),a.crit,[20,19,18,17],{w:'74px'}))}${fl('Multiplicador',sel(k('mult'),a.mult,[2,3,4],{w:'74px'}))}${fl('Bônus de dano manual',inp(k('bonus'),a.bonus,{type:'number',w:'100px'}))}</div>`}
function stepHtml(W){
 const C=calc(W),p=S.step;let h='';
 if(p==0){h=`<h3>Passo 0 — Conceito e nome</h3><p class="mut">Uma boa criatura se descreve em poucas palavras. Qualidade é melhor que quantidade: uma ameaça tem poucas cenas para brilhar.</p>
  ${fl('Nome',inp('W:n',W.n,{ph:'ex.: Dejeto Vivo'}))}
  ${fl('Conceito (1–3 frases: onde vive, como caça, como se relaciona)',`<textarea data-k="W:conc" rows="4" placeholder="Ex.: réptil alado que cospe fogo…">${E(W.conc)}</textarea>`)}
  ${fl('Função (referência narrativa)',sel('W:func',W.func,Object.keys(FUNCS),{re:1}),`<b>${E(W.func)}:</b> ${E(FUNCS[W.func][1])} — papel sugerido: <b>${FUNCS[W.func][0]}</b> <button type="button" data-acd="aplicafunc">usar este papel</button>`)}
  ${fl('Seção / grupo (filtro da aba Ameaças)',inp('W:grupo',W.grupo))}`}
 else if(p==1){h=`<h3>Passo 1 — Tipo, tamanho e papel</h3>
  <div class="acr-g">${fl('Tipo',sel('W:tipo',W.tipo,TIPOS))}${fl('Subtipo (opcional)',inp('W:sub',W.sub,{ph:'ex.: elemental, goblinoide'}))}${fl('Tamanho',sel('W:tam',W.tam,SIZES,{re:1}))}</div>
  ${fl('Papel de combate',sel('W:rl',W.rl,Object.keys(ROLES).map(r=>[r,ROLES[r]]),{re:1}),'Determina as estatísticas básicas (Tabela 2-3). Chefão/capitão = Solo; conjurador/trapaceiro = Especial; assecla = Lacaio.')}
  <h4>Deslocamento (Tabela 2-2)</h4>
  <div class="acr-g">${fl('Terrestre',sel('W:ter',W.ter,['Bípede','Quadrúpede','Nenhum'],{re:1}))}${fl('Velocidade',sel('W:vel',W.vel,['Lento','Normal','Rápido'],{re:1}))}</div>
  <div class="acr-g">${['voo:Voo','esc:Escalada','cav:Escavação','nat:Natação'].map(x=>{const[k,l]=x.split(':');return fl(l,sel('W:'+k,W[k],[['','—'],'Lento','Normal','Rápido'],{re:1}))}).join('')}</div>
  ${fl('Texto livre (substitui o calculado)',inp('W:dsx',W.dsx,{ph:'ex.: 9m (6q), voo 15m (10q)'}),'Se a ameaça tem terrestre, os outros deslocamentos ficam 3m abaixo da tabela. Atual: <b data-live="ds"></b>')}`}
 else if(p==2){const sim=AMF.filter(a=>a.nd==W.nd&&a.rl==W.rl).slice(0,8);
  h=`<h3>Passo 2 — Nível de desafio</h3>${fl('ND',sel('W:nd',W.nd,ndOps(),{re:1}),'O ND funciona como nível de personagem. Pense no patamar do grupo que ela deve desafiar.')}
  <p>Linha inicial (${W.rl}, ND ${W.nd}): Ataque <b>${row(W.rl,W.nd)[0]}</b> · Dano <b>${row(W.rl,W.nd)[1]}</b> · Defesa <b>${row(W.rl,W.nd)[2]}</b> · PV <b>${fmtN(row(W.rl,W.nd)[6])}</b> · CD <b>${row(W.rl,W.nd)[7]}</b> · Resist. <b>${row(W.rl,W.nd).slice(3,6).join('/')}</b></p>
  <h4>Compare com ameaças parecidas (mesmo ND e papel)</h4><ul class="acr-ul">${sim.map(a=>`<li><b>${E(a.n)}</b> — ${E(a.t)}; Def ${E(a.df)}, PV ${E(a.pv)}</li>`).join('')||'<li class="mut">Nenhuma encontrada.</li>'}</ul>`}
 else if(p==3){const lab={df:'Defesa',pv:'Pontos de Vida',atk:'Valor de ataque',dano:'Dano médio (por rodada)',cd:'CD de habilidades'};
  const rr=k=>{const r=row(W.rl,shift(W.nd,W.off[k]));return{df:r[2],pv:r[6],atk:r[0],dano:r[1],cd:r[7]}[k]};
  h=`<h3>Passo 3 — Estatísticas de combate</h3><p class="mut">Valores vêm direto da Tabela 2-3 (${W.rl}, ND ${W.nd}). Ajuste cada estatística em até ±2 ND para o conceito e compense aumentos com reduções. O campo “manual” ignora a tabela.</p>
  <table class="acr-t"><tr><th>Estatística</th><th>Ajuste</th><th>Tabela</th><th>Final</th><th>Manual</th></tr>
  ${Object.keys(lab).map(k=>`<tr><td>${lab[k]}</td><td>${sel('W:off.'+k,W.off[k],offOps,{re:1,w:'96px'})}</td><td>${fmtN(rr(k))}</td><td><b data-live="st:${k}"></b></td><td>${inp('W:ov.'+k,W.ov[k],{w:'74px',type:'number'})}</td></tr>`).join('')}</table>
  <h4>Testes de resistência</h4><p class="mut">Distribua forte (80%), média (50%) e fraca (20%). Criatura vigorosa → Fortitude; ágil → Reflexos; mental/mágica → Vontade.</p>
  <div class="acr-g">${['Fort','Ref','Von'].map(r=>fl(r=='Fort'?'Fortitude':r=='Ref'?'Reflexos':'Vontade',sel('W:res.'+r,W.res[r],[['F','Forte'],['M','Média'],['W','Fraca']],{re:1}))).join('')}</div>
  <table class="acr-t"><tr><th>Teste</th><th>Ajuste</th><th>Final</th><th>Manual</th></tr>${[['fo','Fortitude'],['re','Reflexos'],['vo','Vontade']].map(([k,l])=>`<tr><td>${l}</td><td>${sel('W:off.'+k,W.off[k],offOps,{re:1,w:'96px'})}</td><td><b data-live="st:${k}"></b></td><td>${inp('W:ov.'+k,W.ov[k],{w:'74px',type:'number'})}</td></tr>`).join('')}</table>
  ${(()=>{const s=[W.res.Fort,W.res.Ref,W.res.Von].join('');return s.split('').sort().join('')=='FMW'?'':'<p class="acr-w">⚠ Normalmente cada resistência (forte, média, fraca) é usada uma vez.</p>'})()}
  <h4>Pontos de mana</h4>${chk('W:usaPm',W.usaPm,'Usar PM (evite: prefira habilidades “1 vez por cena”)',{re:1})}${W.usaPm?fl('PM (padrão = 3 por ND)',inp('W:pmMan',W.pmMan,{type:'number',ph:String(Math.max(1,Math.ceil(3*lvlN(W.nd)))),w:'110px'})):''}`}
 else if(p==4){
  h=`<h3>Passo 4 — Ataques</h3><p class="mut"><b>Principal:</b> divide o dano médio da tabela entre seus golpes. <b>Importante:</b> usa as estatísticas do ND e conta como habilidade. <b>Complementar:</b> estatísticas de 2 ND abaixo, não conta como habilidade. Dano médio total (principais): <b data-live="st:dano"></b> · soma real dos golpes principais: <b data-live="st:somaP"></b> · evite mais de 3 golpes por rodada.</p>
  <p class="mut"><b>Vários golpes na mesma linha:</b> use “＋ Juntar outro ataque nesta linha” (ex.: mordida + 2 garras). Cada golpe tem seus próprios dados; o dano médio é repartido entre eles pelo <b>peso</b> (1 = divisão igual; 1,5 = golpe 50% mais forte) e o bônus fixo de cada um completa a conta.</p>
  <datalist id="acr-nat">${Object.keys(NAT).concat(Object.keys(ARM)).map(n=>`<option>${n}</option>`).join('')}</datalist>
  ${W.atk.map((a,i)=>`<div class="acr-card">${compHtml(`atk.${i}`,a,fl('Categoria',sel(`W:atk.${i}.cat`,a.cat,[['P','Principal'],['I','Importante'],['C','Complementar']],{re:1}))+fl('Tipo',sel(`W:atk.${i}.tipo`,a.tipo,['Corpo a Corpo','À Distância'])))}
   ${(a.mais||[]).map((c,j)=>`<div class="acr-sub"><b>＋ Golpe ${j+2} desta linha</b>${compHtml(`atk.${i}.mais.${j}`,c,'')}<button type="button" data-acd="delmais" data-i="${i}" data-j="${j}">✕ Remover este golpe da linha</button></div>`).join('')}
   <div class="acr-line" data-live="ln:${i}"></div><div class="acr-actions"><button type="button" data-acd="addmais" data-i="${i}">＋ Juntar outro ataque nesta linha</button><button type="button" data-acd="delatk" data-i="${i}">🗑 Remover linha de ataque</button></div></div>`).join('')}
  <button type="button" data-acd="addatk">＋ Adicionar ataque</button>`}
 else if(p==5){const lib=S.libOn?libBusca():[];
  h=`<h3>Passo 5 — Habilidades</h3><p class="mut">Regra geral: 1–2 habilidades por patamar (Solo/Lacaio) ou 2–3 (Especial). Equilibre passivas e ativadas. Marque ⊙ para habilidade <b>mágica</b>. Use {CD}, {ATQ}, {DANO}, {DANO2} no texto: são preenchidos pelos números da ficha. <b data-live="nhab"></b></p>
  ${W.hb.map((x,i)=>`<div class="acr-card"><div class="acr-g">${fl('Nome',inp(`W:hb.${i}.nome`,x.nome))}${fl('Ação / custo',inp(`W:hb.${i}.custo`,x.custo,{ph:'Padrão, 2 PM'}))}${chk(`W:hb.${i}.mag`,x.mag,'⊙ mágica')}</div>
   ${fl('Texto',`<textarea data-k="W:hb.${i}.texto" rows="3">${E(x.texto)}</textarea>`)}<button type="button" data-acd="delhb" data-i="${i}">🗑 Remover</button></div>`).join('')}
  <button type="button" data-acd="addhb">＋ Habilidade em branco</button>
  <h4>Modelos prontos</h4><div class="acr-chips">${MOD.map((m,i)=>`<button type="button" data-acd="mod" data-i="${i}">${E(m[0].replace(/ \(.*/,''))}</button>`).join('')}</div>
  <h4>Sentidos e defesas (aparecem no cabeçalho da ficha)</h4>
  ${fl('Sentidos',inp('W:sn',W.sn,{ph:'visão no escuro, faro'}))}<div class="acr-chips">${SENT.map((s,i)=>`<button type="button" data-acd="addsn" data-i="${i}">＋ ${E(s)}</button>`).join('')}</div>
  ${fl('Defesas',inp('W:dx',W.dx,{ph:'redução de dano 10, imunidade a veneno'}))}<div class="acr-chips">${DEFS.map((s,i)=>`<button type="button" data-acd="adddx" data-i="${i}">＋ ${E(s)}</button>`).join('')}</div>
  <h4>Biblioteca: habilidades das ameaças publicadas</h4><p class="mut">“Você também pode basear suas habilidades em outras já existentes.” Busque e use como base (as CDs viram {CD}).</p>
  <input id="acr-lib" type="search" placeholder="🔎 ex.: sopro, veneno, aura, engolir…" value="${E(S.lib)}"><div class="acr-lib">${lib.map((x,i)=>`<div class="acr-li"><div><b>${E(x.t)}</b> <small class="mut">— ${E(x.c)}</small><br><small>${E(x.x.slice(0,170))}${x.x.length>170?'…':''}</small></div><button type="button" data-acd="uselib" data-i="${i}">＋ usar</button></div>`).join('')||(S.lib?'<p class="mut">Nada encontrado.</p>':'')}</div>`}
 else if(p==6){const avl=Object.keys(SK).filter(n=>!W.sk.some(s=>s.n==n));
  h=`<h3>Passo 6 — Atributos e perícias</h3><p class="mut">Atributos não alteram as estatísticas de combate (já definidas pelo ND); valem para testes e perícias não listadas (½ ND + atributo).</p>
  <div class="acr-chips">${Object.keys(PRE).map(n=>`<button type="button" data-acd="pre" data-n="${E(n)}">${E(n)}</button>`).join('')}</div>
  <div class="acr-g6">${AT.map(k=>`<div class="acr-f"><label>${ATN[k]}</label>${inp('W:at.'+k,W.at[k],{type:'number',w:'72px'})}<small data-live="cat:${k}"></small></div>`).join('')}</div>
  <h4>Perícias</h4><table class="acr-t"><tr><th>Perícia</th><th>Treinada</th><th>Bônus</th><th>Nota</th><th>Valor</th></tr>
  ${[['Iniciativa','ini','des'],['Percepção','pc','sab']].map(([n,k])=>`<tr><td>${n}</td><td>${chk(`W:${k}.t`,W[k].t,'')}</td><td>${sel(`W:${k}.b`,W[k].b,[0,2,5,10],{w:'70px'})}</td><td></td><td><b data-live="sk:${k}"></b></td></tr>`).join('')}
  ${W.sk.map((s,i)=>`<tr><td>${s.n}</td><td>${chk(`W:sk.${i}.t`,s.t,'')}</td><td>${sel(`W:sk.${i}.b`,s.b,[0,2,5,10],{w:'70px'})}</td><td>${inp(`W:sk.${i}.nota`,s.nota,{ph:'ex.: +10 na água',w:'150px'})}</td><td><b data-live="sk:${i}"></b> <button type="button" data-acd="delsk" data-i="${i}">✕</button></td></tr>`).join('')}</table>
  <div class="acr-g">${fl('Adicionar perícia',`<select id="acr-addsk"><option value="">Escolher…</option>${avl.map(n=>`<option>${n}</option>`).join('')}</select>`)}</div><p class="mut">Bônus: +2/+5 para hábil ou vantagem racial; +10 para excepcional ou capacidade mágica. Luta e Pontaria usam o valor dos ataques (sempre treinadas se houver ataque). Treinamento: +${C.tr}.</p>`}
 else if(p==7){h=`<h3>Passo 7 — Equipamento e tesouro</h3><p class="mut">Equipamento é cosmético (os números já estão definidos), mas evite combinações que os números não representem (Defesa baixa com armadura completa).</p>
  ${fl('Equipamento',inp('W:eq',W.eq,{ph:'ex.: cota de malha, espada longa'}))}
  <div class="acr-g">${fl('Tesouro',sel('W:tsCat',W.tsCat,['Nenhum','Metade','Padrão','Dobro'],{re:1}))}${fl('Observação',inp('W:tsObs',W.tsObs,{ph:'exceto itens alquímicos'}))}</div>
  ${fl('Tesouro especial',inp('W:tsEsp',W.tsEsp,{ph:'1d6 doses de ácido'}))}${chk('W:tsCd',W.tsCd,`Mostrar CD para extrair = 15 + ND = <b>${15+lvl(W.nd)}</b>`,{re:1})}`}
 else h=`<h3>Revisar e salvar</h3><p class="mut">Confira o resultado à direita. Para ajustes finos, salve e use <b>✏️ Editar ficha</b> (modo texto).</p><div class="acr-actions"><button class="pri" type="button" data-acd="salvar">💾 Salvar ameaça</button><button type="button" data-acd="copiar">📋 Copiar ficha</button><button type="button" data-acd="aotexto">✏️ Abrir no editor de texto</button><button type="button" data-acd="limparw">🧹 Começar outra</button></div>`;
 return h}

function libBusca(){
 if(!S._libIdx){const m=new Map();AMF.filter(a=>!a.cust).forEach(a=>(a.hb||[]).forEach(([t,x])=>{if(!t||t.length>60)return;const k=nrm(t.replace(/\(.*\)/,'').replace(/CD\s*\d+/,'').trim());if(!m.has(k))m.set(k,{t,x,c:a.n,b:nrm(t+' '+x)})}));S._libIdx=[...m.values()]}
 const q=nrm(S.lib).split(' ').filter(Boolean);if(!q.length)return[];return(S._libR=S._libIdx.filter(i=>q.every(w=>i.b.includes(w))).slice(0,14))}

/* edição de ficha em texto */
function editHtml(F){
 const f=(l,k,o={})=>fl(l,o.ta?`<textarea data-k="E:${k}" rows="${o.ta}">${E(getP(F,k))}</textarea>`:inp('E:'+k,getP(F,k),o));
 return`<h3>✏️ Editor da ficha</h3>${F._nota?`<p class="acr-w">${E(F._nota)}</p>`:''}
 <div class="acr-g">${f('Nome','n')}${f('ND','nd',{w:'80px'})}${fl('Papel',sel('E:rl',F.rl,Object.keys(ROLES),{}))}</div>
 <div class="acr-g">${f('Tipo e tamanho','t')}${f('Seção','g')}</div>
 <div class="acr-g">${f('Iniciativa','ini')}${f('Percepção','pc')}${f('Sentidos','sn')}</div>
 <div class="acr-g">${f('Defesa','df')}${f('Fort','fo')}${f('Ref','re')}${f('Von','vo')}</div>
 <div class="acr-g">${f('Defesas especiais','dx')}${f('PV','pv')}${f('PM','pm')}${f('Deslocamento','ds')}</div>
 ${fl('Ataques (um por linha)',`<textarea data-k="E:aqt" rows="4">${E((F.aq||[]).join('\n'))}</textarea>`)}
 ${fl('Habilidades (uma por linha: Título :: texto)',`<textarea data-k="E:hbt" rows="8">${E((F.hb||[]).map(([t,x])=>t?t+' :: '+x:x).join('\n'))}</textarea>`)}
 ${f('Atributos','at')}${f('Perícias','pe')}${f('Equipamento','eq')}${f('Tesouro','ts')}${fl('Descrição',`<textarea data-k="E:desc" rows="3">${E(F.desc||'')}</textarea>`)}
 <div class="acr-actions"><button class="pri" type="button" data-acd="salvar">💾 Salvar ameaça</button><button type="button" data-acd="copiar">📋 Copiar</button></div>`}
function syncE(){const F=S.E;if(!F)return;if(F._aqt!=null){F.aq=F._aqt.split('\n').map(s=>s.trim()).filter(Boolean)}
 if(F._hbt!=null){F.hb=F._hbt.split('\n').map(s=>s.trim()).filter(Boolean).map(l=>{const i=l.indexOf(' :: ');return i<0?['',l]:[l.slice(0,i),l.slice(i+4)]})}}

function modHtml(bando){
 const M=S.M,base=M.base!=null?AMF.find(a=>a.id==M.base):null,q=nrm(M.q||'').split(' ').filter(Boolean);
 const res=AMF.filter(a=>!q.length||q.every(w=>nrm(a.n+' '+a.t+' '+(a.g||'')).includes(w))).slice(0,60);
 let h=`<h3>${bando?'👥 Criar bando':'🔧 Modificar criatura'}</h3><p class="mut">${bando?'Transforma uma criatura em um bando: novo ND, tamanho maior, dano ×2/×4/×6 por patamar acima e habilidade Bando.':'Mantém as diferenças da criatura-base em relação à Tabela 2-3 ao mudar ND e papel; ajusta CD, ataques, dano e perícias.'}</p>
 ${fl('1) Criatura-base',`<input id="acr-mq" type="search" placeholder="🔎 buscar entre todas as ameaças…" value="${E(M.q)}"><select id="acr-mb" size="7">${res.map(a=>`<option value="${a.id}"${a.id==M.base?' selected':''}>${E(a.n)} — ND ${E(a.nd)} ${E(a.rl||'')} (${E(a.lv||'AA')})</option>`).join('')}</select>`)}`;
 if(!base)return h+'<p class="mut">Escolha uma criatura.</p>';
 if(!M.nd)M.nd=String(base.nd);if(!M.rl)M.rl=base.rl||'Solo';
 const nd=M.nd,pj=Math.max(0,pat(nd)-pat(base.nd)),mult=[1,2,4,6][Math.min(3,pj)];
 h+=`<div class="acr-g">${fl('Nome da nova ficha',inp('M:n',M.n,{ph:base.n+(bando?' (bando)':' (modificado)')}))}${fl('Novo ND',sel('M:nd',M.nd,ndOps(),{re:1}),bando?`Referência: dez indivíduos → ND ${shift(base.nd,3)} (+2 a +4); dezenas/cem → ND ${shift(base.nd,7)} (+6 a +8).`:'')}${fl('Papel',sel('M:rl',M.rl,Object.keys(ROLES),{re:1}))}</div>`;
 if(bando)h+=`<div class="acr-g">${fl('Quantidade',sel('M:q2',M.q2,[['10','~10 indivíduos (+1 tamanho)'],['100','~100 indivíduos (+3 tamanhos)'],['x','Outra']],{re:1}))}${fl('Aumento de tamanho (categorias)',sel('M:tam',M.tam,[0,1,2,3]))}${fl('Composição (descrição)',inp('M:comp',M.comp,{ph:'oito a doze aquin’ne'}))}</div><p><button type="button" data-acd="sugbando">💡 Sugerir ND e tamanho pela quantidade</button> Multiplicador de dano: <b>×${mult}</b> (${pj} patamar(es) acima)</p>`;
 else h+=chk('M:esc',M.esc,'Escalar também os dados de dano das habilidades (aproximado — revise)');
 h+=`<table class="acr-t"><tr><th>Estatística</th><th>Antes</th><th>Depois</th></tr>${cmpTab(base,{rl:M.rl,nd}).map(r=>`<tr><td>${r[0]}</td><td>${E(r[1])}</td><td><b>${E(r[2])}</b></td></tr>`).join('')}</table>
 <div class="acr-actions"><button class="pri" type="button" data-acd="${bando?'gerabando':'geramod'}">⚙️ Gerar ficha</button></div><p class="mut">A ficha gerada abre no editor de texto para revisão antes de salvar.</p>`;return h}

function minhasHtml(){const L=lista();return`<h3>📁 Minhas ameaças (${L.length})</h3><div class="acr-actions"><button type="button" data-acd="exp">⬇️ Exportar tudo (JSON)</button><button type="button" data-acd="imp">⬆️ Importar JSON</button><input id="acr-file" type="file" accept=".json,application/json" hidden></div>
 <div class="acr-lib">${L.map(a=>`<div class="acr-li"><div><b>${E(a.n)}</b> <small class="mut">— ND ${E(a.nd)} · ${E(a.rl)} · ${E(a.t)}</small></div><div class="acr-chips"><button type="button" data-acd="edit" data-id="${a.id}">✏️</button><button type="button" data-acd="dup" data-id="${a.id}">⧉</button><button type="button" data-acd="del" data-id="${a.id}">🗑</button></div></div>`).join('')||'<p class="mut">Nada criado ainda.</p>'}</div>`}

function prevCard(F){
 return`<article class="amc acr-prev"><div class="amh"><h4>${E(F.n)}</h4><span class="vxpg amnd">ND ${E(F.nd)}</span></div><div class="amsub"><span class="amrl amrl-${E(F.rl)}">${E(F.rl)}</span><span class="vxcat">${E(F.t)}</span></div>${F.desc?`<p><i>${E(F.desc)}</i></p>`:''}<div class="amfc">${typeof amxFicha=='function'?amxFicha(F):''}</div></article>`}

function side(){
 let F,ck='';
 if(S.mode=='novo'){F=build(S.W);ck=checks(S.W).map(([l,t])=>`<li class="acr-${l}">${l=='ok'?'✅':l=='warn'?'⚠️':'ℹ️'} ${E(t)}</li>`).join('')}
 else if(S.mode=='edit'&&S.E){syncE();F=S.E}
 else if(S.mode=='mod'||S.mode=='bando'){const b=S.M.base!=null?AMF.find(a=>a.id==S.M.base):null;F=b}
 return F?prevCard(F)+(ck?`<h4>Avisos de equilíbrio</h4><ul class="acr-ul">${ck}</ul>`:''):'<p class="mut">A ficha aparece aqui.</p>'}

function liveFill(){
 const box=root();if(!box||S.mode!='novo')return;const W=S.W,C=calc(W);
 box.querySelectorAll('[data-live]').forEach(e=>{const[k,a]=e.dataset.live.split(':');let v='';
  if(k=='st')v=a=='dano'?C.dano:a=='pv'?fmtN(C.pv):a in C?C[a]:'';else if(k=='ds')v=C.ds||'—';else if(k=='ln'){const l=C.lines[+a];v=l?`${l.txt}  ·  `+l.parts.map(p=>`${p.nome}${p.q>1?' ×'+p.q:''}: alvo ${p.alvo} por golpe (dados ${p.dBase}, médio real ${p.medio})`).join(' · ')+(l.parts.length>1?`  ·  soma da linha ${l.medio}`:''):''}
  else if(k=='cat')v=cat(+W.at[a]||0);else if(k=='nhab')v=`Habilidades atuais: ${C.nHab}.`;else if(k=='sk'){v=a=='ini'?sg(C.ini):a=='pc'?sg(C.pc):(C.skl[+a]?sg(C.skl[+a].v):'')}
  e.textContent=v});
 }
function draw(){
 const box=root();if(!box)return;const fs=box.querySelector('.acr-form'),sc=fs?fs.scrollTop:0;
 const tabs=[['novo','🛠️ Nova ameaça'],['mod','🔧 Modificar'],['bando','👥 Bando'],['minhas','📁 Minhas']];if(S.E)tabs.splice(1,0,['edit','✏️ Editor']);
 let form='';if(S.mode=='novo')form=`<div class="acr-steps">${PASSOS.map((p,i)=>`<button type="button" data-acd="passo" data-i="${i}" aria-pressed="${i==S.step}">${p}</button>`).join('')}</div>${stepHtml(S.W)}<div class="acr-nav"><button type="button" data-acd="ant"${S.step==0?' disabled':''}>◀ Anterior</button><button type="button" data-acd="prox"${S.step==8?' disabled':''}>Próximo ▶</button><button class="pri" type="button" data-acd="salvar">💾 Salvar</button></div>`;
 else if(S.mode=='edit')form=editHtml(S.E);else if(S.mode=='mod')form=modHtml(false);else if(S.mode=='bando')form=modHtml(true);else form=minhasHtml();
 box.innerHTML=`<div class="acr-box" role="dialog" aria-label="Criador de ameaças"><div class="acr-hd"><b class="acr-t0">🛠️ Criador de Ameaças</b><div class="acr-tabs">${tabs.map(([k,l])=>`<button type="button" data-acd="modo" data-m="${k}" aria-pressed="${S.mode==k}">${l}</button>`).join('')}</div><button type="button" data-acd="fechar" class="acr-x" aria-label="Fechar">✕</button></div>
 <div class="acr-main"><div class="acr-form">${form}</div><div class="acr-side" id="acr-side">${side()}</div></div></div>`;
 const nf=box.querySelector('.acr-form');if(nf)nf.scrollTop=sc;liveFill()}
function refresh(){const s=$a('acr-side');if(s)s.innerHTML=side();liveFill();if(S.mode=='novo')try{localStorage.setItem(DKEY,JSON.stringify(S.W))}catch(e){}}

/* ---------- ações ---------- */
function abre(mode,opts){
 if(!window.AMF_OK&&window.carregaAmeacas){carregaAmeacas().then(()=>abre(mode,opts)).catch(()=>{});return}
 if(!root()){const d=document.createElement('div');d.id='acrc';document.body.appendChild(d)}
 root().hidden=false;S.aberto=true;S.mode=mode||S.mode;
 if(opts&&opts.F){S.E=JSON.parse(JSON.stringify(opts.F));S.mode='edit'}
 draw()}
function fecha(){const r=root();if(r){r.hidden=true;r.innerHTML=''}S.aberto=false}
function novaDe(F){ /* editar ficha existente */
 if(F._w){S.W=JSON.parse(JSON.stringify(F._w));S.W._id=F.id;S.step=8;abre('novo')}
 else{S.E=JSON.parse(JSON.stringify(F));abre('edit')}}
function salvar(){
 let F;if(S.mode=='novo'){if(!S.W.n.trim()){toast&&toast('Dê um nome à ameaça.');S.step=0;draw();return}F=build(S.W);F.id=S.W._id||0}
 else if(S.mode=='edit'){syncE();F=S.E;if(!F.n||!F.n.trim()){toast&&toast('Dê um nome à ameaça.');return}}else return;
 const g=grava(F);if(S.mode=='novo')S.W._id=g.id;else S.E.id=g.id;
 if(typeof toast=='function')toast(`💾 ${g.n} salva em “${LV}” (ND ${g.nd})`);try{localStorage.removeItem(DKEY)}catch(e){}}
const copia=F=>{const t=typeof amxTexto=='function'?amxTexto(F):F.n;navigator.clipboard.writeText(t).then(()=>toast&&toast(F.n+' copiado'),()=>prompt('Copie:',t))};

document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-ac],[data-acd]');if(!b)return;
 if(b.dataset.ac){const a=b.dataset.ac,id=+b.dataset.id,F=AMF.find(z=>z.id==id);
  if(a=='novo'){try{const d=JSON.parse(localStorage.getItem(DKEY)||'null');if(d&&d.n!==undefined&&(d.n||d.hb.length)&&confirm('Retomar o rascunho da última ameaça ('+(d.n||'sem nome')+')?'))S.W=Object.assign(newW(),d);else if(!S.W.n)S.W=newW()}catch(x){}S.step=0;abre('novo')}
  else if(a=='mod')abre('mod');else if(a=='bando')abre('bando');else if(a=='minhas')abre('minhas');
  else if(a=='editar'&&F)novaDe(F);
  else if(a=='dup'&&F){const c=JSON.parse(JSON.stringify(F));c.id=0;c.n+=' (cópia)';if(c._w){c._w.n=c.n;c._w._id=0}grava(c);toast&&toast('Duplicada.')}
  else if(a=='del'&&F){if(confirm('Excluir “'+F.n+'”?')){AMF.splice(AMF.indexOf(F),1);salvaTodos();invalida()}}
  else if(a=='copiarc'&&F)copia(F);return}
 const a=b.dataset.acd,W=S.W,i=+b.dataset.i;
 if(a=='fechar')fecha();
 else if(a=='modo'){S.mode=b.dataset.m;draw()}
 else if(a=='passo'){S.step=i;draw()}else if(a=='ant'){S.step=Math.max(0,S.step-1);draw()}else if(a=='prox'){S.step=Math.min(8,S.step+1);draw()}
 else if(a=='aplicafunc'){W.rl=FUNCS[W.func][0];draw()}
 else if(a=='addatk'){W.atk.push({cat:'C',tipo:'Corpo a Corpo',nome:'Pancada',qtd:1,arma:'n:Pancada',passos:0,dado:'1d6',dtipo:'impacto',extra:'',crit:20,mult:2,bonus:''});draw()}
 else if(a=='delatk'){W.atk.splice(i,1);draw()}
 else if(a=='addmais'){(W.atk[i].mais=W.atk[i].mais||[]).push(NEWC());draw()}
 else if(a=='delmais'){W.atk[i].mais.splice(+b.dataset.j,1);draw()}
 else if(a=='addhb'){W.hb.push({nome:'',custo:'',mag:false,texto:''});draw()}
 else if(a=='delhb'){W.hb.splice(i,1);draw()}
 else if(a=='mod'){const m=MOD[i],x=m[0].match(/^(.*?)\s*(?:\((.*)\))?$/);W.hb.push({nome:x[1],custo:x[2]||'',mag:false,texto:m[1]});draw()}
 else if(a=='addsn'){const s=SENT[i];if(!W.sn.includes(s))W.sn=(W.sn?W.sn+', ':'')+s;draw()}
 else if(a=='adddx'){const s=DEFS[i];if(!W.dx.includes(s))W.dx=(W.dx?W.dx+', ':'')+s;draw()}
 else if(a=='uselib'){const x=S._libR&&S._libR[i];if(x){const m=x.t.match(/^(.*?)\s*\((.*)\)\s*$/);W.hb.push({nome:(m?m[1]:x.t).replace(/CD\s*\d+/g,'CD {CD}'),custo:m?m[2]:'',mag:false,texto:x.x.replace(/CD\s*(\d+)/g,'CD {CD}')});toast&&toast('Habilidade adicionada — ajuste os números.');draw()}}
 else if(a=='pre'){const p=PRE[b.dataset.n];AT.forEach((k,j)=>W.at[k]=p[j]);draw()}
 else if(a=='delsk'){W.sk.splice(i,1);draw()}
 else if(a=='salvar')salvar();
 else if(a=='copiar'){copia(S.mode=='novo'?build(S.W):(syncE(),S.E))}
 else if(a=='aotexto'){S.E=build(S.W);S.E.id=S.W._id||0;S.mode='edit';draw()}
 else if(a=='limparw'){S.W=newW();S.step=0;draw()}
 else if(a=='geramod'||a=='gerabando'){const M=S.M,base=AMF.find(z=>z.id==M.base);if(!base)return;const bd=a=='gerabando',pj=Math.max(0,pat(M.nd)-pat(base.nd));
  S.E=transforma(base,{n:M.n,nd:M.nd,rl:M.rl,esc:M.esc,bando:bd,mult:[1,2,4,6][Math.min(3,pj)],tam:+M.tam||0,comp:M.comp});S.mode='edit';draw()}
 else if(a=='sugbando'){const M=S.M,base=AMF.find(z=>z.id==M.base);if(!base)return;const c=M.q2=='100';M.nd=shift(base.nd,c?7:3);M.tam=c?3:1;draw()}
 else if(a=='edit'){novaDe(AMF.find(z=>z.id==+b.dataset.id))}
 else if(a=='dup'){const F=AMF.find(z=>z.id==+b.dataset.id);if(F){const c=JSON.parse(JSON.stringify(F));c.id=0;c.n+=' (cópia)';if(c._w){c._w.n=c.n;c._w._id=0}grava(c);draw()}}
 else if(a=='del'){const F=AMF.find(z=>z.id==+b.dataset.id);if(F&&confirm('Excluir “'+F.n+'”?')){AMF.splice(AMF.indexOf(F),1);salvaTodos();invalida();draw()}}
 else if(a=='exp'){const t=JSON.stringify(lista(),(k,v)=>k=='_atq'||k=='_b'?undefined:v,1),u=URL.createObjectURL(new Blob([t],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='minhas-ameacas-arton.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 else if(a=='imp'){const f=$a('acr-file');if(f)f.click()}
});
const onIn=e=>{const t=e.target;
 if(t.id=='acr-lib'){S.lib=t.value;S.libOn=true;const q=document.querySelector('.acr-lib');if(q){const r=libBusca();q.innerHTML=r.map((x,i)=>`<div class="acr-li"><div><b>${E(x.t)}</b> <small class="mut">— ${E(x.c)}</small><br><small>${E(x.x.slice(0,170))}${x.x.length>170?'…':''}</small></div><button type="button" data-acd="uselib" data-i="${i}">＋ usar</button></div>`).join('')||(S.lib?'<p class="mut">Nada encontrado.</p>':'')}return}
 if(t.id=='acr-mq'){S.M.q=t.value;if(e.type=='input'){draw();const n=$a('acr-mq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}return}
 if(t.id=='acr-mb'){S.M.base=+t.value;S.M.nd='';S.M.rl='';S.M.n='';draw();return}
 if(t.id=='acr-addsk'){if(t.value&&e.type=='change'){S.W.sk.push({n:t.value,t:true,b:0,nota:''});draw()}return}
 if(t.id=='acr-file'&&e.type=='change'){const f=t.files[0];if(!f)return;f.text().then(tx=>{try{let L=JSON.parse(tx);if(!Array.isArray(L))L=[L];let n=0;L.forEach(a=>{if(a&&a.n&&Array.isArray(a.aq)&&Array.isArray(a.hb)){a.id=0;grava(a);n++}});toast&&toast(`⬆️ ${n} ameaça(s) importada(s)`);draw()}catch(x){alert('Arquivo inválido.')}});return}
 const k=t.dataset&&t.dataset.k;if(!k)return;const ci=k.indexOf(':'),rt=k.slice(0,ci),p=k.slice(ci+1),tgt=rt=='W'?S.W:rt=='E'?S.E:S.M;if(!tgt)return;
 let v=t.type=='checkbox'?t.checked:t.value;
 if(rt=='E'&&(p=='aqt'||p=='hbt'))tgt['_'+p]=v;else setP(tgt,p,v);
 if(rt=='W'){const m=p.match(/^atk\.(\d+)\.(?:mais\.(\d+)\.)?arma$/);if(m){const a=m[2]!=null?S.W.atk[+m[1]].mais[+m[2]]:S.W.atk[+m[1]],val=a.arma;if(val.startsWith('n:')){a.nome=val.slice(2);a.dtipo=NAT[a.nome]}else if(val.startsWith('w:')){const w=ARM[val.slice(2)];a.nome=val.slice(2);a.dtipo=w[1];a.crit=w[2];a.mult=w[3]}}
  if(/^(off|res|nd|rl|tam)/.test(p)){/* ajustes numéricos de selects: converter */ if(/^off\./.test(p))setP(tgt,p,+v)}
  if(/\.(passos|crit|mult|b)$/.test(p)||/^(ini|pc)\.b$/.test(p))setP(tgt,p,+v)}
 if(rt=='M'&&p=='tam')S.M.tam=+v;
 if(t.dataset.re){if(e.type=='change')draw()}else refresh()};
document.addEventListener('input',onIn);document.addEventListener('change',onIn);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&S.aberto)fecha()});

window.ACR={abre,calc,build,transforma,checks,T,NDS,newW,lista,state:S};
})();
