/* Automação do Cosmólogo (Mitos de Arton): mão de cartas (2d20 + 1d20 a cada quatro níveis), cartas aprimoradas,
   Afortunado / Tirar do Monte / Trocar a Mão, cemitério, Coringa, Sacrificar, Vínculo das Almas, Oráculos Errante e
   Primordial, passivos das cartas (PA), Carta Prismática e Lançar as Cartas (janela 💥 Usar) e os poderes de classe.
   Usa o motor de mitos-racas.js. Estado na ficha: f.cosm (persistido com a ficha). */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,C='Cosmólogo';
const nv=f=>paNivel(f,'cosmologo'),tem=(f,n)=>!!achar(f,C,n);
const uso=(s,n,pm,txt,o)=>ACOES.push([s,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lem=(n,txt)=>uso(C,n,0,txt,{rot:'lembrete'});
const LIM=4;

/* ---------- as 20 cartas (número = resultado do d20) ---------- */
const NOMES=['Allihanna','Azgher','Glórienn','Kallyadranoch','Keenn','Khalmyr','Lena','Lin-Wu','Marah','Megalokk','Nimb','Oceano','Ragnar','Sszzaas','Tanna-Toh','Tauron','Tenebra','Thyatis','Valkaria','Wynna'];
const PERC=[null,'sobr','inve','perc','vont','guer','intu','cura','inic','dipl','inti',null,'atle','fort','enga','conh','atle','furt','intu','refl','mist'];
const PNOME={sobr:'Sobrevivência',inve:'Investigação',perc:'Percepção',vont:'Vontade',guer:'Guerra',intu:'Intuição',cura:'Cura',inic:'Iniciativa',dipl:'Diplomacia',inti:'Intimidação',atle:'Atletismo',fort:'Fortitude',enga:'Enganação',conh:'Conhecimento',furt:'Furtividade',refl:'Reflexos',mist:'Misticismo'};
const errante=f=>tem(f,'Oráculo Errante'),prim=f=>tem(f,'Oráculo Primordial');
const ERR={3:'Aharadak',5:'Arsenal',13:'Hyninn',16:'Thwor'};
const nome=(f,c)=>errante(f)&&ERR[c]?ERR[c]:(prim(f)&&c==13?'Tilliann':NOMES[c-1]);
const pericia=(f,c)=>errante(f)&&c==3?'refl':errante(f)&&c==13?'furt':errante(f)&&c==16?'inti':(prim(f)&&c==13?null:PERC[c]);
const RDM=f=>tem(f,'Resistência Meteórica')?2:1,RSM=f=>tem(f,'Resistência Meteórica')&&nv(f)>=17?2:1;
const lv5=f=>Math.floor(nv(f)/5),lv4=f=>Math.floor((nv(f)-1)/4);
const social=['dipl','enga','inti','atua'];
const escudo=f=>(f.inv||[]).some(i=>i.eq&&i.tipo=='escudo');
const profArma=f=>((f.prof&&f.prof.armas)||[]).includes('marcial'),profEsc=f=>((f.prof&&f.prof.arm)||[]).includes('esc');
const nivTotal=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0),treinoTot=f=>{const n=nivTotal(f);return n>14?6:n>6?4:2};

/* ---------- estado ---------- */
const novo=()=>({dados:[],mao:[],ent:[],sac:[],livre:[],pen:0,rr:0,ex:0,tr:0,ant:[],fix:{manga:[],manga1:[],rep:[]},cor:0,corUso:0,sacUso:0,cemUso:0,nimb:null,ling:0,tt:[],um:{},iq:null,pfx:{armas:[],arm:[]},alli:[],wyn:[],conc:null,til:null});
const S=f=>{const c=f.cosm=f.cosm||novo();for(const k in novo())if(c[k]===undefined)c[k]=novo()[k];return c};
const L=f=>f.cosm?S(f):novo();   /* leitura sem criar */
const carta=(f,v)=>{const r=L(f).fix.rep.find(x=>x[0]==v);return r?r[1]:v};
const livre=f=>nv(f)>=20&&tem(f,'O Nada e o Vazio');
const nDados=f=>2+lv4(f);
const devotos=f=>{try{return divToks(f).map(d=>norm(d))}catch(e){return[]}};
/* cartas sorteadas (sem repetir) e quantas vezes cada uma saiu */
const sorteadas=f=>{const m=new Map();L(f).dados.forEach(d=>{if(d.x)return;const c=carta(f,d.v);m.set(c,(m.get(c)||0)+1)});return m};
const rolou=(f,c)=>L(f).dados.some(d=>carta(f,d.v)==c);
const marcada=(f,c)=>tem(f,'Cartas Marcadas')&&L(f).dados.some(d=>carta(f,d.v)==c&&L(f).ant.includes(d.v));
const devota=(f,c)=>tem(f,'Devoto das Cartas')&&rolou(f,c)&&devotos(f).includes(norm(NOMES[c-1]));
const aprim=(f,c)=>{if(livre(f))return true;const n=(sorteadas(f).get(c)||0),x=L(f).dados.filter(d=>d.x&&carta(f,d.v)==c).length;
 return n+x>=2||marcada(f,c)||devota(f,c)||(L(f).fix.manga.includes(c)&&rolou(f,c))};
const gratis=(f,c)=>devota(f,c)||L(f).cor==c;
const fixas=f=>[...L(f).fix.manga,...L(f).fix.manga1];
/* mão = cartas que valem agora (gratuitas + fixas + as escolhidas que não foram entregues/sacrificadas) */
const mao=f=>{const c=L(f),s=new Set();fixas(f).forEach(x=>s.add(x));if(c.cor)s.add(c.cor);
 c.mao.forEach(x=>{if(!c.ent.includes(x)&&!c.sac.includes(x))s.add(x)});
 sorteadas(f).forEach((q,x)=>{if(devota(f,x)&&!c.ent.includes(x)&&!c.sac.includes(x))s.add(x)});
 return[...s].sort((a,b)=>a-b)};
const contadas=f=>mao(f).filter(c=>!gratis(f,c));
const pool=f=>{const c=L(f),s=new Set();sorteadas(f).forEach((q,x)=>s.add(x));c.dados.forEach(d=>{if(d.x)s.add(carta(f,d.v))});return[...s].sort((a,b)=>a-b)};
const cemiterio=f=>pool(f).filter(c=>!mao(f).includes(c)&&!L(f).ent.includes(c)&&!L(f).sac.includes(c));
const autoMao=f=>{const c=S(f);if(livre(f))return;const fx=new Set(fixas(f)),gr=[],sel=[];
 let rest=LIM-fx.size;
 const ordem=[...new Set(c.dados.map(d=>carta(f,d.v)))];
 for(const x of ordem){if(rest<=0)break;if(fx.has(x)||gr.includes(x)||devota(f,x)||c.sac.includes(x)||c.ent.includes(x))continue;sel.push(x);rest--}
 c.mao=sel};
const novoDado=(f,x)=>{const c=S(f);for(let i=0;i<60;i++){const v=dR(20),k=carta(f,v);
  if(c.sac.includes(k))continue;
  if(!x&&c.dados.filter(d=>!d.x&&carta(f,d.v)==k).length>=2)continue;
  return{v,x:!!x}}return{v:dR(20),x:!!x}};

/* ---------- passivos das cartas (PA: sem chamar derive) ---------- */
const efCarta=(f,atr,c,up)=>{const n=nv(f),o={},M=RDM(f),I=atr.int;
 const P=(k,v)=>{if(v)o[k]=(o[k]||0)+v};
 if(c==2){P('rd:fogo',(up?10:5)*M);P('rd:luz',(up?10:5)*M)}
 if(c==4){P('resc:magia',(up?5:2)*RSM(f));P('resc:medo',(up?5:2)*RSM(f));P('rd:mundano',(up?10:5)*M)}
 if(c==5&&errante(f)){P('atk',2);P('dano',2);P('def',2)}   /* Arsenal: +2 na Defesa, no ataque e no dano com armas, sem condição */
 else if(c==5){const b=2+(up?lv5(f):0);if(up||profArma(f)){P('atk',b);P('dano',b)}if(escudo(f)&&(up||profEsc(f)))P('def',b)}
 if(c==13&&errante(f)&&up){P('sk:enga',I);P('sk:ladi',I)}   /* Hyninn aprimorada: Int em Enganação e Ladinagem */
 if(c==16&&errante(f))P('sk:inti',up?5:2);   /* Thwor: CD de medo e Intimidação */
 if(c==12){P('natdesl',1);P('camufl',1);if(up)P('camufs',1)}   /* Oceano: nado igual ao deslocamento, camuflagem leve (total submerso, se aprimorada) */
 if(c==14)P('resc:veneno',(up?5:2)*RSM(f));
 if(c==9){const b=Math.max(0,Math.min(I,n));P('pv',b);P('def',b);P('res',b);social.forEach(k=>P('sk:'+k,b));if(up)P('rd',b*M)}
 if(c==10&&up)P('pv',n);
 if(c==17){P('rd:frio',(up?10:5)*M);P('rd:trevas',(up?10:5)*M)}
 if(c==18){const b=2+(up?lv5(f):0);P('sk:intu',b);P('sk:vont',b)}
 if(c==19){P('desl',up?6:3);P('resc:medo',(up?5:2)*RSM(f));P('resc:movimento',(up?5:2)*RSM(f))}
 return o};
const soma=(o,p)=>{for(const k in p)if(p[k])o[k]=(o[k]||0)+p[k]};
passivo(C,'Oráculo Divino',(f,atr)=>{const o={},c=L(f);if(f.cosm)f.cosm.iq=atr.int;
 mao(f).forEach(x=>soma(o,efCarta(f,atr,x,aprim(f,x))));soma(o,ttEf(f));
 if(c.pen)o.pm=-c.pen;
 if(c.um.glo&&mao(f).includes(3))o.atk=(o.atk||0)+atr.int;   /* Glórienn: +Int no próximo ataque */
 return o});
/* Tanna-Toh: treina perícias escolhidas (soma o treino só onde a ficha ainda não tem); aprimorada: +2 nas perícias treinadas */
const ttPer=f=>{const c=L(f);return mao(f).includes(15)?c.tt.slice(0,1+lv4(f)):[]};
const treinada=(f,k)=>!!((f.per&&f.per[k]&&f.per[k].tr)||ttPer(f).includes(k));
const ttEf=f=>{const o={};if(!mao(f).includes(15))return o;const T=treinoTot(f);
 ttPer(f).forEach(k=>{if(!(f.per&&f.per[k]&&f.per[k].tr))o['sk:'+k]=(o['sk:'+k]||0)+T});
 if(aprim(f,15))PER.map(p=>p[0]).forEach(k=>{if(treinada(f,k))o['sk:'+k]=(o['sk:'+k]||0)+2});
 return o};
passivo(C,'Guiado pelas Estrelas',(f,atr)=>{const o={pm:atr.int},vis=new Set();
 mao(f).forEach(c=>{const k=pericia(f,c);if(!k)return;o['sk:'+k]=(o['sk:'+k]||0)+(vis.has(k)?2:atr.int);vis.add(k)});return o});
Object.assign(PA_ROT,{natdesl:'natação igual ao deslocamento (1 = sim)',camufl:'camuflagem leve (1 = sim)',camufs:'camuflagem total submerso (1 = sim)',deslv:'m de deslocamento de voo',atk:'no ataque',dano:'no dano',res:'nas resistências',pv:'PV','rd:luz':'RD luz','rd:trevas':'RD trevas','rd:fogo':'RD fogo','rd:frio':'RD frio','rd:mundano':'RD mundano','resc:magia':'contra magia','resc:medo':'contra medo','resc:veneno':'contra veneno','resc:movimento':'contra efeitos de movimento',pm:'PM','sk:inve':'Investigação','sk:sobr':'Sobrevivência','sk:perc':'Percepção','sk:vont':'Vontade','sk:guer':'Guerra','sk:intu':'Intuição','sk:cura':'Cura','sk:inic':'Iniciativa','sk:dipl':'Diplomacia','sk:inti':'Intimidação','sk:atle':'Atletismo','sk:fort':'Fortitude','sk:enga':'Enganação','sk:conh':'Conhecimento','sk:furt':'Furtividade','sk:refl':'Reflexos','sk:mist':'Misticismo','sk:atua':'Atuação','sk:ladi':'Ladinagem'});

/* dados extras de dano das cartas: Azgher (luz) e Tenebra (trevas) somam em todo ataque (não multiplicam no crítico) */
XD.add(f=>{if(!X(f))return[];const h=mao(f),o=[];
 if(h.includes(2))o.push({d:aprim(f,2)?'1d12':'1d8',t:'luz',n:nome(f,2)});
 if(h.includes(17))o.push({d:aprim(f,17)?'1d12':'1d8',t:'trevas',n:nome(f,17)});
 return o});

const intq=f=>{const c=L(f);return c.iq!=null?c.iq:num(f.attr.int.b)+num(f.attr.int.r)+num(f.attr.int.t)};
XD.add(f=>{if(!X(f)||!f.cosm)return[];const u=f.cosm.um||{},h=mao(f),o=[];
 if(u.rag&&h.includes(13)&&nome(f,13)=='Ragnar')o.push({d:(1+lv4(f))+'d'+(aprim(f,13)?8:6),t:'trevas',n:'Ragnar'});
 if(u.glo2&&h.includes(3)&&nome(f,3)=='Glórienn'&&aprim(f,3))o.push({d:'2d8',t:'luz',n:'Glórienn'});
 if(u.hyn&&h.includes(13)&&nome(f,13)=='Hyninn')o.push({d:Math.max(1,intq(f))+'d6',t:'',n:'Hyninn (furtivo)'});
 return o});

/* ---------- efeitos por atributo (Tauron, Nimb): o PA não mexe nos atributos, então viram efeitos da ficha ---------- */
const ATRK=['for','des','con','int','sab','car'];
const sincEf=f=>{f.ef=(f.ef||[]).filter(e=>!String(e.pex||'').startsWith('cos|a|'));
 const h=mao(f),add=(alvo,v,n)=>{if(v)f.ef.push({n,alvo,v,on:true,cena:false,pex:'cos|a|'+alvo+'|'+n})};
 if(h.includes(16)&&aprim(f,16)&&nome(f,16)=='Tauron')add('atr:for',2,'Tauron');
 const nb=L(f).nimb;
 if(h.includes(11)&&nb){ATRK.forEach(k=>{if(nb.sel.includes(k))add('atr:'+k,1,'Nimb');else if(nb.d<6&&nb.sel.length>=nb.d)add('atr:'+k,-1,'Nimb')})}};
const GRAU=f=>nv(f)>=15?2:nv(f)>=7?1:0,TIPOSA=['ajudante','assassino','atirador','combatente','destruidor','fortão','guardião','perseguidor','vigilante'];
const achaMag=n=>(CATALOGO.mag||[]).find(m=>norm(m.n)==norm(n));
const poeMag=(f,n,pex)=>{const s=achaMag(n);if(s&&!f.mag.some(m=>m.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex})};
const sincExtra=f=>{if(!X(f))return;const c=S(f),h=mao(f);
 /* Arsenal (Oráculo Errante) torna proficiente; a marca sai junto com a carta */
 const a=new Set(),r=new Set();
 if(h.includes(5)&&nome(f,5)=='Arsenal'){a.add('marcial');r.add('pes');if(aprim(f,5)){a.add('exotica');r.add('esc')}}
 f.prof=f.prof||{armas:[],arm:[]};f.prof.armas=f.prof.armas||[];f.prof.arm=f.prof.arm||[];
 [['armas',a],['arm',r]].forEach(([k,want])=>{c.pfx[k]=c.pfx[k].filter(x=>{if(want.has(x))return true;f.prof[k]=f.prof[k].filter(y=>y!=x);return false});
  want.forEach(x=>{if(!f.prof[k].includes(x)){f.prof[k].push(x);c.pfx[k].push(x)}})});
 /* Allihanna: o companheiro espiritual entra em Parceiros e some com a carta */
 const wa=h.includes(1)&&nome(f,1)=='Allihanna'?c.alli.slice(0,aprim(f,1)?2:1).filter(Boolean):[];
 f.parc=(f.parc||[]).filter(p=>!p.cosA||wa.includes(p.cosA));
 wa.forEach(t=>{if(!f.parc.some(p=>p.cosA==t)){const src=(CATALOGO.par||[]).find(o=>norm(o.n)==norm(t+' (tipo de parceiro)'));
  if(src)f.parc.push({...JSON.parse(JSON.stringify(src)),id:uid(),niv:GRAU(f)+1,nome:'Companheiro espiritual',notas:'Allihanna (Oráculo Divino): some quando a carta sai da mão',cosA:t})}});
 f.parc.forEach(p=>{if(p.cosA)p.niv=GRAU(f)+1});
 /* magias: Wynna (1º círculo, uma por nível ímpar) e Divinauta (Teletransporte e Viagem Planar) */
 f.mag=f.mag||[];
 const W=h.includes(20)&&nome(f,20)=='Wynna'?c.wyn.slice(0,Math.ceil(nv(f)/2)):[];
 f.mag=f.mag.filter(m=>{const x=String(m.pex||'');return !x.startsWith('cos:w|')||W[+x.slice(6)]==m.n});
 W.forEach((n,i)=>{if(n)poeMag(f,n,'cos:w|'+i)});
 const dv=tem(f,'Divinauta')&&nv(f)>=13?['Teletransporte','Viagem Planar']:[];
 f.mag=f.mag.filter(m=>{const x=String(m.pex||'');return !x.startsWith('cos:d|')||dv.some(n=>norm(n)==norm(m.n))});
 dv.forEach(n=>poeMag(f,n,'cos:d|'+n));
 /* Concessão Oracular: o poder concedido dura enquanto a carta estiver na mão */
 const ex=(f.pod||[]).find(p=>p.pex=='cos:conc');
 if(c.conc&&tem(f,'Concessão Oracular')&&h.includes(c.conc.c)){
  if(!ex||ex.n!=c.conc.p){f.pod=(f.pod||[]).filter(p=>p.pex!='cos:conc');
   const s=(CATALOGO.pod||[]).find(p=>p.t=='concedido'&&p.n==c.conc.p&&norm(p.s)==norm(nome(f,c.conc.c)));if(s)f.pod.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'cos:conc'})}}
 else{f.pod=(f.pod||[]).filter(p=>p.pex!='cos:conc');c.conc=null}};

const sincroniza=f=>{sincEf(f);sincExtra(f)};
/* ---------- texto de cada carta (só para a interface) ---------- */
const int_=f=>num(derive(f).atr.int);
const TXT=(f,c,up)=>{const n=nv(f),M=RDM(f),R=RSM(f),I=int_(f),nm=nome(f,c),s=(a,b)=>up?b:a;
 switch(nm){
 case'Allihanna':return `companheiro animal espiritual de ${s('um tipo','dois tipos')} à escolha, pela progressão do quadro (entra em Parceiros: escolha o tipo abaixo)`;
 case'Azgher':return `RD fogo e luz ${s(5,10)*M}; aura de luz (raio 6m); +${s('1d8','1d12')} de luz em todo dano (somado sozinho nos ataques)`;
 case'Glórienn':return `arco ou arma corpo a corpo leve/ágil: 1 PM soma Int (+${I}) no ataque${up?'; +2 PM: +2d8 de luz':''}`;
 case'Kallyadranoch':return `+${s(2,5)*R} nas resistências contra magia e medo; RD ${s(5,10)*M}/mundano`;
 case'Arsenal':return `proficiência com armas marciais${up?', exóticas':''} e armaduras pesadas${up?' e escudos':''} (marcada na ficha enquanto a carta estiver na mão); +2 na Defesa, nos testes de ataque e nas rolagens de dano com armas`;
 case'Keenn':{const b=2+(up?lv5(f):0);return `proficiente com armas marciais e escudos (marque na ficha); +${b} no ataque e no dano${up?'':profArma(f)?'':' (só vale se você já era proficiente com armas marciais: marque a proficiência na ficha)'}, +${b} na Defesa com escudo${up||profEsc(f)?'':' (só se já era proficiente com escudos)'}`}
 case'Khalmyr':return `1/rodada: d20 abaixo de 10 vira 10 (3 PM)${up?'; em resistência, 5 PM':''}`;
 case'Lena':return `2 PM, 1/rodada: teste de Cura; 1d8+1 PV por 10 pontos${up?' (+1 PM por cada 5 pontos adicionais)':''}`;
 case'Lin-Wu':{const k=up?lv4(f):0;return `início do combate: ${passoDano('1d10',k)} PV e ${passoDano('1d6',k)} PM temporários; sai da mão se testar Enganação, Furtividade ou Ladinagem`}
 case'Marah':{const b=Math.max(0,Math.min(I,n));return `+${b} (Int até o nível) em PV, Defesa, resistências e testes sociais${up?' e na RD':''}; sai da mão se causar dano ou perda de vida`}
 case'Megalokk':return `${up?`+${n} PV; `:''}arma natural 1d6 (se já tem uma arma natural, suba o dano dela um passo à mão); 1 PM: ataque corpo a corpo extra com ela (1/rodada)`;
 case'Nimb':return `escolha 1d6 atributos para +1; se o dado for menor que 6, os outros têm −1${up?'; 3 PM: rerrolar um teste (1/rodada; se falhar de novo, perde 1d6 PM)':''}`;
 case'Oceano':return `camuflagem ${s('leve','leve (total submerso)')}, nado igual ao deslocamento, sem penalidade ao lutar submerso`;
 case'Ragnar':return `1/rodada: ataque que acerta causa +${1+lv4(f)}d${s(6,8)} de trevas`;
 case'Sszzaas':return `+${s(2,5)*R} nas resistências a veneno; 1/rodada: ataque que acerta faz o alvo perder ${s('1d12','3d12')} PV`;
 case'Tanna-Toh':return `treina ${1+lv4(f)} perícia(s) à escolha, mesmo fora da classe${up?'; +2 nas perícias em que é treinado':''}`;
 case'Tauron':return `${up?'+2 Força; ':''}dano corpo a corpo, natural e desarmado +1 passo (+2 nas investidas)`;
 case'Tenebra':return `RD frio e trevas ${s(5,10)*M}; visão no escuro (até a mágica); +${s('1d8','1d12')} de trevas em todo dano (somado sozinho nos ataques)`;
 case'Thyatis':{const b=2+(up?lv5(f):0);return `+${b} em Intuição e Vontade; cura acelerada ${s(5,10)} em combate`}
 case'Valkaria':return `+${s(2,5)*R} nas resistências a medo e movimento; +${s(3,6)}m de deslocamento`;
 case'Wynna':return `aprende e lança ${Math.ceil(n/2)} magia(s) ${s('arcana(s)','arcana(s) ou divina(s)')} de 1º círculo (Int), como bardo de nível ${n} (escolha abaixo)`;
 case'Aharadak':return `3 PM, ${s('ação padrão','ação de movimento')}: soma Int (+${Math.max(0,Math.min(I,n))}, limitada ao nível, sem acumular com efeitos que somam Int) a ataques, Defesa e Reflexos até o fim da cena`;
 case'Hyninn':return `${up?`+${I} (Int) em Enganação e Ladinagem; `:''}1/rodada: ataque contra alvo desprevenido ou flanqueado em alcance curto causa +${I}d6 (1d6 por ponto de Int)`;
 case'Thwor':return `+${s(2,5)} na CD dos seus efeitos de medo (some à mão) e em Intimidação; 1 PM: rola 1d${s(8,12)} e aplica no próximo teste`;
 case'Tilliann':return `um item seu recebe uma melhoria${up?' e um encanto':''} à escolha (exceto material especial), sem pré-requisitos e fora dos limites do item`;
 }return ''};

/* ---------- ações ---------- */
const gasta=(f,n,pm,txt)=>{if(pm&&mcCusto(f,{n,cpm:pm})===false)return false;logRoll(n,(pm||0)+' PM',txt,'usado');return true};
const AC={
 khal(f){gasta(f,'Khalmyr',3,'o d20 (abaixo de 10) vira 10 antes de saber o resultado; 1/rodada')},
 khal2(f){gasta(f,'Khalmyr (resistência)',5,'o d20 (abaixo de 10) vira 10 em teste de resistência; 1/rodada')},
 lena(f){const D=derive(f),t=dR(20)+num(D.sk.cura.tot),q=Math.floor(Math.max(0,t)/10);let s=0;for(let i=0;i<q;i++)s+=dR(8)+1;
  /* aprimorada: cada 5 pontos do teste além dos 10 de cada dado libera mais um 1d8+1, por +1 PM; o limite é o que o teste permite e os PM que sobram */
  const ex=aprim(f,7)?Math.floor(Math.max(0,t)/5)-q:0,sobra=Math.max(0,num(f.pm.v)+num(f.pm.t)-2),lim=Math.min(ex,sobra);
  let x=0;if(lim>0){const r=typeof prompt=='function'?prompt(`Lena aprimorada — teste de Cura ${t}.\nPM extras (cada +1 PM cura mais 1d8+1 PV), de 0 a ${lim}:`,'0'):null;x=Math.max(0,Math.min(lim,Math.floor(num(r))))}
  let e=0;for(let i=0;i<x;i++)e+=dR(8)+1;
  if(!gasta(f,'Lena',2+x,`Cura ${t}: ${q}× (1d8+1) = ${s} PV${x?` + ${x}× (1d8+1) extra = ${e} PV`:''} nas criaturas escolhidas em alcance curto${ex>x?` · aprimorada: ainda dava para +${ex-x}× (1d8+1) por +1 PM cada`:''}`))return;
  COSMV.curaAlvos(s+e)},
 linwu(f){const k=aprim(f,8)?lv4(f):0,pv=rdAux(passoDano('1d10',k)),pm=rdAux(passoDano('1d6',k)),p0=num(f.pv.t),m0=num(f.pm.t);f.pv.t=Math.max(p0,pv);f.pm.t=Math.max(m0,pm);
  S(f).lw={pv:pv>p0?pv:0,pm:pm>m0?pm:0};   /* o que foi concedido: sai no fim da cena */
  logRoll('Lin-Wu',' 0 PM',`${pv} PV e ${pm} PM temporários até o fim da cena`,'usado')},
 mega(f){gasta(f,'Megalokk',1,'ataque corpo a corpo extra com a arma natural (1/rodada, ao agredir com outra arma)')},
 ssz(f){const up=aprim(f,14),q=up?3:1;let s=0;for(let i=0;i<q;i++)s+=dR(12);logRoll('Sszzaas',' 0 PM',`alvo perde ${q}d12 = ${s} PV (1/rodada, no ataque que acertar)`,s);COSMV.perdaAlvos(f,s)},
 nimb3(f){gasta(f,'Nimb',3,'rerrola um teste seu ou de aliado em alcance curto (1/rodada); se ainda fracassar, perde 1d6 PM ('+dR(6)+')')},
 thya(f){const q=aprim(f,18)?10:5,D=derive(f);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+q);logRoll('Thyatis',' 0 PM',`cura acelerada: +${q} PV (início do turno, só em combate)`,'usado')},
 thwor(f){const up=aprim(f,16),r=dR(up?12:8);gasta(f,'Thwor',1,`1d${up?12:8} = ${r} no próximo teste (Intimidação)`)},
 aha(f){const k='cos|aha';if((f.ef||[]).some(e=>e.pex==k)){f.ef=f.ef.filter(e=>e.pex!=k);return}
  if(mcCusto(f,{n:'Aharadak',cpm:3})===false)return;const b=Math.max(0,Math.min(int_(f),nv(f)));f.ef=f.ef||[];
  [['atk',b],['def',b],['sk:refl',b]].forEach(([alvo,v])=>f.ef.push({n:'Aharadak (Int)',alvo,v,on:true,cena:true,pex:k}));
  logRoll('Aharadak','3 PM',`+${b} (Int, limitada ao nível) em ataques, Defesa e Reflexos até o fim da cena; não acumula com efeitos que somam Int`,'usado')},
 tauron(f){const k='cos|tauron';if((f.ef||[]).some(e=>e.pex==k)){f.ef=f.ef.filter(e=>e.pex!=k);return}
  (f.ef=f.ef||[]).push({n:'Tauron (passo de dano)',alvo:'passo',v:1,on:true,cena:true,pex:k})}
};
/* Lin-Wu: no fim da cena saem os PV e PM temporários que a carta deu (o que sobrou deles; temporários de outra fonte maiores ficam) */
const lwFim=f=>{const w=f&&f.cosm&&f.cosm.lw;if(!w)return false;if(w.pv&&num(f.pv.t)<=w.pv)f.pv.t=0;if(w.pm&&num(f.pm.t)<=w.pm)f.pm.t=0;delete f.cosm.lw;return true};
const rdAux=s=>{const m=String(s).match(/(\d+)d(\d+)/);if(!m)return 0;let t=0;for(let i=0;i<+m[1];i++)t+=dR(+m[2]);return t};
/* botões por carta na mão */
const BOT=(f,c,up)=>{const nm=nome(f,c),B=[],b=(a,t)=>B.push(`<button type="button" class="mini" data-cos="${a}">${t}</button>`);
 const u=L(f).um,tg=(k,t)=>B.push(`<button type="button" class="mini${u[k]?' on':''}" data-cos="um|${k}">${u[k]?'✓ ':''}${t}</button>`);
 if(nm=='Glórienn'){tg('glo','+Int no ataque (1 PM)');if(up)tg('glo2','+2d8 luz no dano (2 PM)')}
 if(nm=='Ragnar')tg('rag',`+${1+lv4(f)}d${up?8:6} trevas no dano (1/rodada)`);
 if(nm=='Hyninn')tg('hyn',`furtivo +${Math.max(1,intq(f))}d6 no dano (1/rodada)`);
 if(nm=='Aharadak'){const on=(f.ef||[]).some(e=>e.pex=='cos|aha');B.push(`<button type="button" class="mini${on?' on':''}" data-cos="aha">${on?'✓ ':''}Int em ataque, Defesa e Reflexos (3 PM)</button>`)}
 if(nm=='Khalmyr'){b('khal','d20→10 (3 PM)');if(up)b('khal2','resistência (5 PM)')}
 if(nm=='Lena')b('lena','curar (2 PM)');
 if(nm=='Lin-Wu')b('linwu','início de combate');
 if(nm=='Megalokk')b('mega','ataque extra (1 PM)');
 if(nm=='Sszzaas')b('ssz','rolar veneno');
 if(nm=='Nimb'&&up)b('nimb3','rerrolar (3 PM)');
 if(nm=='Thyatis')b('thya','cura acelerada');
 if(nm=='Thwor')b('thwor','1d10 (1 PM)');
 if(nm=='Tauron'){const on=(f.ef||[]).some(e=>e.pex=='cos|tauron');B.push(`<button type="button" class="mini${on?' on':''}" data-cos="tauron">${on?'✓ ':''}passo de dano</button>`)}
 return B.join(' ')};

/* ---------- interface ---------- */
const X=f=>achar(f,C,'Oráculo Divino');
function html(f){if(!X(f))return '';const c=L(f),n=nv(f),h=mao(f),ct=contadas(f),lv=livre(f),pl=pool(f),cem=cemiterio(f);
 const afort=tem(f,'Afortunado'),rrMax=1+lv4(f),exMax=tem(f,'Tirar do Monte')&&n>=3?1+Math.floor((n-3)/5):0;
 let o=`<div class="dica" data-cosbox><p><b>🎴 Oráculo Divino</b> · ${lv?'cartas escolhidas (20º nível)':nDados(f)+'d20'} · mão ${ct.length}/${LIM}${h.length>ct.length?` (+${h.length-ct.length} fora do limite)`:''}${c.pen?` · PM máx. −${c.pen}`:''}</p><p>`;
 if(!lv&&!c.dados.length)o+=`<button type="button" class="mini" data-cos="rolar">🎲 Rolar as cartas</button> `;
 if(tem(f,'Trocar a Mão')&&!lv)o+=`<button type="button" class="mini" data-cos="trocar">Trocar a mão (${c.tr}/${1+lv4(f)}) · 1 h</button> `;
 o+=`<button type="button" class="mini" data-cos="nova">🌠 Nova aventura</button> <button type="button" class="mini" data-cos="cena">↺ Nova cena</button></p>`;
 if(!lv&&c.dados.length){o+=`<p>Dados: ${c.dados.map((d,i)=>{const k=carta(f,d.v);return `<span class="tag">${d.x?'+':''}${d.v}${k!=d.v?'→'+k:''} ${esc(nome(f,k))}${c.sac.includes(k)?' ✝':''}`
   +(afort&&!d.x&&c.rr<rrMax?` <button type="button" class="mini" data-cos="rr|${i}" title="−1 PM máx.">↻</button>`:'')+`</span>`}).join(' ')}</p>`;
  if(exMax&&c.ex<exMax&&c.rr<rrMax)o+=`<p><button type="button" class="mini" data-cos="extra">+1 dado (Tirar do Monte, −2 PM máx.) ${c.ex}/${exMax}</button></p>`}
 if(lv){const livres=NOMES.map((x,i)=>i+1).filter(x=>!h.includes(x));
  o+=`<p><select data-coss="add"><option value="">adicionar carta…</option>${livres.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select></p>`}
 const linhas=lv?h:[...new Set([...pl,...h])].sort((a,b)=>a-b);
 if(linhas.length)o+=`<ul style="margin:.3em 0;padding-left:1.1em">`+linhas.map(x=>{const up=aprim(f,x),est=h.includes(x)?'m':c.ent.includes(x)?'e':c.sac.includes(x)?'s':'d';
  const fx=fixas(f).includes(x);
  return `<li><b>${x} ${esc(nome(f,x))}</b>${up?' ★':''}${gratis(f,x)?' <small>(fora do limite)</small>':''}${fx?' <small>(fixa)</small>':''}${pericia(f,x)?` <small>· ${PNOME[pericia(f,x)]}</small>`:''}<br><small>${esc(TXT(f,x,up))}</small><br>`
   +(est=='s'?'<small>sacrificada ✝</small>':`<select data-coss="est|${x}"${fx||lv?' disabled':''}><option value="m"${est=='m'?' selected':''}>na mão</option><option value="d"${est=='d'?' selected':''}>descartada</option>${tem(f,'Vínculo das Almas')?`<option value="e"${est=='e'?' selected':''}>entregue ao grupo</option>`:''}</select>`)
   +(est=='m'?' '+BOT(f,x,up):'')+(lv&&est=='m'?` <button type="button" class="mini" data-cos="tira|${x}">remover</button>`:'')
   +(est=='m'&&tem(f,'Sacrificar as Cartas')&&n>=9&&!c.sacUso?` <button type="button" class="mini" data-cos="sac|${x}">✝ sacrificar</button>`:'')
   +(est=='m'&&tem(f,'Carta Coringa')&&!c.corUso&&!gratis(f,x)?` <button type="button" class="mini" data-cos="cor|${x}">🃏 coringa</button>`:'')+`</li>`}).join('')+`</ul>`;
 /* Tanna-Toh */
 if(h.includes(15)){const mx=1+lv4(f),ja=ttPer(f),op=PER.filter(p=>!ja.includes(p[0])&&!(f.per&&f.per[p[0]]&&f.per[p[0]].tr));
  o+=`<p>Tanna-Toh (${ja.length}/${mx}): ${ja.map(k=>`<span class="tag">${esc((PER.find(p=>p[0]==k)||[0,k])[1])} <button type="button" class="mini" data-cos="ttx|${k}" title="remover">✕</button></span>`).join(' ')||'nenhuma perícia escolhida'} ${ja.length<mx?`<select data-coss="tt"><option value="">treinar perícia…</option>${op.map(p=>`<option value="${p[0]}">${esc(p[1])}</option>`).join('')}</select>`:''}</p>`}
 /* Nimb */
 if(h.includes(11)){const nb=c.nimb;o+=`<p>Nimb: <button type="button" class="mini" data-cos="nimb">🎲 rolar 1d6</button>${nb?` d6 = <b>${nb.d}</b> · escolha ${nb.d} atributo(s): ${ATRK.map(k=>`<label><input type="checkbox" data-cosnimb="${k}"${nb.sel.includes(k)?' checked':''}>${k.toUpperCase()}</label>`).join(' ')}`:''}</p>`}
 /* deslocamentos e sentidos que as cartas dão (calculados, sem lembrete solto) */
 {const ext=[],Dd=derive(f),ds=num(f.desl)+num((Dd.E||{}).desl);
  if(h.includes(12)&&nome(f,12)=='Oceano')ext.push(`Oceano: nado ${ds} m · camuflagem ${aprim(f,12)?'leve (total se submerso)':'leve'} · sem penalidade ao lutar submerso (no VTT: o token mostra o nado e o marcador 🏊 Nadando usa esse deslocamento e vale a camuflagem total)`);
  if(h.includes(2)&&nome(f,2)=='Azgher')ext.push('Azgher: aura de luz de 6 m (no VTT o token ilumina sozinho)');
  if(h.includes(17)&&nome(f,17)=='Tenebra')ext.push('Tenebra: visão no escuro 18 m, até a mágica (no VTT o token enxerga sozinho)');
  if(tem(f,'Divinauta')&&(f.ef||[]).some(e=>String(e.pex||'').startsWith('mr|Cosmólogo|Divinauta')&&e.on))ext.push('Divinauta (fora de Arton): voo 18 m · não precisa respirar · imune a frio (no VTT: o marcador 🪽 Voando usa o voo na régua do token)');
  if(ext.length)o+=`<p><small>${ext.map(esc).join('<br>')}</small></p>`}
 /* Tilliann (Oráculo Primordial): melhoria (e, aprimorada, encanto) num item seu, sem pré-requisitos */
 if(h.includes(13)&&nome(f,13)=='Tilliann'){const it=(f.inv||[]).find(i=>i.id==c.til)||null,up=aprim(f,13);
  o+=`<p>Tilliann, item com melhoria${up?' e encanto':''}: <select data-coss="til"><option value="">escolher item…</option>${(f.inv||[]).map(i=>`<option value="${i.id}"${c.til==i.id?' selected':''}>${esc(i.n)}</option>`).join('')}</select>${it?` <button type="button" class="mini" data-cos="tilm">✨ melhoria</button>${up?` <button type="button" class="mini" data-cos="tile">🔮 encanto</button>`:''}`:''} <small>sem pré-requisitos; não conta nos limites do item</small></p>`}
 /* Allihanna: companheiro espiritual */
 if(h.includes(1)&&nome(f,1)=='Allihanna'){const n2=aprim(f,1)?2:1;o+=`<p>Allihanna, companheiro espiritual (${['iniciante','veterano','mestre'][GRAU(f)]}): ${Array.from({length:n2},(_,i)=>`<select data-coss="alli|${i}"><option value="">tipo ${i+1}…</option>${TIPOSA.map(t=>`<option value="${t}"${c.alli[i]==t?' selected':''}>${t}</option>`).join('')}</select>`).join(' ')} <small>entra em Parceiros e sai com a carta</small></p>`}
 /* Wynna: magias de 1º círculo */
 if(h.includes(20)&&nome(f,20)=='Wynna'){const up=aprim(f,20),q=Math.ceil(n/2),op=(CATALOGO.mag||[]).filter(m=>+m.ci==1&&(m.t=='arc'||m.t=='uni'||(up&&m.t=='div'))).map(m=>m.n).sort((a,b)=>a.localeCompare(b));
  o+=`<p>Wynna, magias de 1º círculo (${q}): ${Array.from({length:q},(_,i)=>`<select data-coss="wyn|${i}"><option value="">magia ${i+1}…</option>${op.map(m=>`<option${c.wyn[i]==m?' selected':''}>${esc(m)}</option>`).join('')}</select>`).join(' ')} <small>entram em Magias e saem com a carta</small></p>`}
 /* Concessão Oracular: poder concedido pela carta */
 if(tem(f,'Concessão Oracular')&&h.length){const op=[];h.forEach(x=>(CATALOGO.pod||[]).filter(p=>p.t=='concedido'&&norm(p.s)==norm(nome(f,x))).forEach(p=>op.push([x,p.n])));
  o+=`<p>Concessão Oracular${c.conc?': <b>'+esc(c.conc.p)+'</b> ('+esc(nome(f,c.conc.c))+')':''} <select data-coss="conc"><option value="">poder concedido…</option>${op.map(([x,m])=>`<option value="${x}|${esc(m)}"${c.conc&&c.conc.c==x&&c.conc.p==m?' selected':''}>${esc(nome(f,x))}: ${esc(m)}</option>`).join('')}</select> <small>as O&R do deus valem; quebrar tira o poder e a carta sai da mão (sem perder PM)</small></p>`}
 /* escolhas fixas */
 const esc1=(nomeP,lista,alvo,rot)=>{const ja=alvo.length;return tem(f,nomeP)?`<p>${esc(nomeP)}: ${ja?alvo.map(x=>`<b>${x} ${esc(nome(f,x))}</b>`).join(', ')+' (fixa)':`<select data-coss="fix|${nomeP}"><option value="">${rot}</option>${lista.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select>`}</p>`:''};
 const todas=NOMES.map((x,i)=>i+1);
 o+=esc1('Carta na Manga',todas,c.fix.manga1,'escolher carta (não muda depois)')+esc1('Cartas na Manga',todas,c.fix.manga,'escolher carta (não muda depois)');
 if(tem(f,'Carta Repetida'))o+=`<p>Carta Repetida: ${c.fix.rep.map(r=>`${r[0]}→<b>${r[1]} ${esc(nome(f,r[1]))}</b>`).join(', ')||'nenhuma'} <select data-coss="rep"><option value="">trocar carta…</option>${todas.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select> <select data-coss="rep2"><option value="">por…</option>${todas.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select> <button type="button" class="mini" data-cos="rep">fixar</button></p>`;
 if(tem(f,'Cemitério de Cartas')&&n>=9&&cem.length&&ct.length)o+=`<p>Cemitério (5 PM, 1/cena${c.cemUso?' · usado':''}): <select data-coss="cemSai"><option value="">sai da mão…</option>${ct.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select> <select data-coss="cemEnt"><option value="">entra…</option>${cem.map(x=>`<option value="${x}">${x} ${esc(nome(f,x))}</option>`).join('')}</select> <button type="button" class="mini" data-cos="cem">trocar</button></p>`;
 return o+`</div>`}
const x0=PEXT.html;PEXT.html=f=>x0(f)+html(f);

function agir(f,a){const c=S(f),[k,v]=a.split('|');
 if(AC[k]){AC[k](f)}
 else if(k=='rolar'||k=='trocar'){if(k=='trocar'){if(c.tr>=1+lv4(f))return toast('Sem usos de Trocar a Mão nesta aventura');c.tr++;c.rr=0;c.ex=0}
  c.dados=[];for(let i=0;i<nDados(f);i++)c.dados.push(novoDado(f,false));autoMao(f);
  logRoll('Oráculo Divino',nDados(f)+'d20',c.dados.map(d=>`${d.v} ${nome(f,carta(f,d.v))}`).join(' · '),'cartas')}
 else if(k=='rr'){const i=+v;if(c.rr>=1+lv4(f))return toast('Sem rerrolagens de Afortunado');c.pen++;c.rr++;c.dados[i]=novoDado(f,false);autoMao(f)}
 else if(k=='extra'){c.pen+=2;c.rr++;c.ex++;c.dados.push(novoDado(f,true));autoMao(f)}
 else if(k=='tilm'||k=='tile'){const it=(f.inv||[]).find(i=>i.id==c.til);if(!it)return toast('Escolha o item');
  if(k=='tilm'&&typeof melModal=='function'){UI.mel={id:it.id,sel:(it.mel||[]).map(x=>({...x})),ign:true};melModal(f,it)}
  else if(k=='tile'&&typeof encModal=='function'){UI.enc={id:it.id,sel:(it.enc||[]).slice()};encModal(f,it)}return}
 else if(k=='um'){const U={glo:[1,'Glórienn','+Int no teste de ataque com arco ou arma leve/ágil'],glo2:[2,'Glórienn','+2d8 de luz no dano'],rag:[0,'Ragnar','dados de trevas no dano do ataque que acertar'],hyn:[0,'Hyninn','dados de ataque furtivo no dano (alvo desprevenido ou flanqueado)']}[v];
  if(c.um[v])delete c.um[v];else{if(U[0]&&mcCusto(f,{n:U[1],cpm:U[0]})===false)return;c.um[v]=1;logRoll(U[1],U[0]+' PM',U[2]+' no próximo ataque (soma sozinho e desliga depois)','usado')}}
 else if(k=='nova'){if(c.dados.length)c.ant=c.dados.filter(d=>!d.x).map(d=>d.v);Object.assign(c,{dados:[],mao:[],ent:[],sac:[],livre:[],pen:0,rr:0,ex:0,tr:0,cor:0,corUso:0,sacUso:0,cemUso:0,nimb:null,tt:[],um:{},conc:null});f.ef=(f.ef||[]).filter(e=>e.pex!='cos|aha');lwFim(f)}
 else if(k=='cena'){c.cemUso=0;c.um={};f.ef=(f.ef||[]).filter(e=>e.pex!='cos|aha');lwFim(f)}
 else if(k=='sac'){const x=+v;if(c.sacUso)return toast('Já sacrificou uma carta nesta aventura');c.sacUso=1;c.sac.push(x);c.mao=c.mao.filter(y=>y!=x);
  logRoll('Sacrificar as Cartas',' 0 PM',`${x} ${nome(f,x)} sacrificada: o alvo que morreu volta com 1 PV e 0 PM (só uma vez por criatura). Esta carta não sai mais nesta aventura: role de novo`,'usado')}
 else if(k=='cor'){c.cor=+v;c.corUso=1}
 else if(k=='ttx'){c.tt=c.tt.filter(y=>y!=v)}
 else if(k=='tira'){c.mao=c.mao.filter(y=>y!=+v)}
 else if(k=='nimb'){c.nimb={d:dR(6),sel:[]}}
 else if(k=='rep'){const a1=+c.repDe,a2=+c.repPara;if(!a1||!a2||a1==a2)return toast('Escolha as duas cartas');if(c.fix.rep.some(r=>r[0]==a1))return toast('Essa carta já foi trocada');c.fix.rep.push([a1,a2]);delete c.repDe;delete c.repPara}
 else if(k=='cem'){const s=+c.cemSai,e=+c.cemEnt;if(c.cemUso)return toast('Cemitério já usado nesta cena');if(!s||!e)return toast('Escolha as duas cartas');
  if(mcCusto(f,{n:'Cemitério de Cartas',cpm:5})===false)return;c.cemUso=1;c.mao=c.mao.filter(y=>y!=s);c.mao.push(e);delete c.cemSai;delete c.cemEnt;
  logRoll('Cemitério de Cartas','5 PM',`${s} ${nome(f,s)} vai para o cemitério; ${e} ${nome(f,e)} vai para a mão`,'usado')}
 sincroniza(f);save();renderFichas()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-fichas [data-cos]'),f=b&&cur();if(f&&X(f))agir(f,b.dataset.cos)});
document.addEventListener('change',e=>{const t=e.target,f=t.dataset&&cur();if(!f||!X(f))return;const c=S(f);
 if(t.dataset.cosnimb){const k=t.dataset.cosnimb,nb=c.nimb;if(!nb)return;if(t.checked){if(nb.sel.length>=nb.d){t.checked=false;return toast(`Escolha só ${nb.d} atributo(s)`)}nb.sel.push(k)}else nb.sel=nb.sel.filter(x=>x!=k);sincroniza(f);save();return renderFichas()}
 const s=t.dataset.coss;if(!s)return;const [k,v]=s.split('|');
 if(k=='est'){const x=+v,ent=c.ent.filter(y=>y!=x);c.ent=ent;
  if(t.value=='m'){if(!c.mao.includes(x)){if(contadas(f).length>=LIM&&!gratis(f,x)){toast('A mão aceita '+LIM+' cartas');return renderFichas()}c.mao.push(x)}}
  else{c.mao=c.mao.filter(y=>y!=x);if(t.value=='e')c.ent.push(x)}}
 else if(k=='add'){const x=+t.value;if(x&&!mao(f).includes(x)){if(contadas(f).length>=LIM){toast('A mão aceita '+LIM+' cartas');return renderFichas()}c.mao.push(x)}}
 else if(k=='fix'){const x=+t.value;if(!x)return;const L0={'Carta na Manga':'manga1','Cartas na Manga':'manga'}[v];c.fix[L0].push(x);c.mao=c.mao.filter(y=>y!=x)}
 else if(k=='rep'){c.repDe=+t.value;return save()}else if(k=='rep2'){c.repPara=+t.value;return save()}
 else if(k=='tt'){if(t.value&&!c.tt.includes(t.value)&&c.tt.length<1+lv4(f))c.tt.push(t.value)}
 else if(k=='til'){c.til=t.value||null}else if(k=='alli'){c.alli[+v]=t.value}else if(k=='wyn'){c.wyn[+v]=t.value}
 else if(k=='conc'){const [x,...rs]=t.value.split('|');c.conc=t.value?{c:+x,p:rs.join('|')}:null}
 else if(k=='cemSai'){c.cemSai=+t.value;return save()}else if(k=='cemEnt'){c.cemEnt=+t.value;return save()}
 sincroniza(f);save();renderFichas()});

/* arma natural de Megalokk */
const nat0=PEXT.naturais;
PEXT.naturais=f=>{const Lr=[...nat0(f)];if(X(f)&&mao(f).includes(10))
  Lr.push({id:'pexvib-cos',n:'Arma natural (Megalokk)',dano:'1d6',tdano:'',critA:20,critM:2,atq:'luta',datr:'for',alc:'—',nat:true});
 return Lr};

/* ---------- poderes de classe ---------- */
const cartas=f=>mao(f).length;
uso(C,'Barreira de Cartas',1,f=>`+${cartas(f)} na Defesa (1 por carta na mão) até o fim da cena`,{rot:'Defesa por carta',ef:f=>[['def',cartas(f)]]});
uso(C,'Guerreiro Estelar',2,f=>{const D=derive(f),d=Math.max(0,D.atr.int-Math.max(D.atr.for,D.atr.des));return `vincula a mente à arma até o fim da cena: Inteligência como atributo-chave do ataque (+${d} sobre o maior entre For e Des; cada arma soma a própria diferença, inclusive a que usa o atributo menor)`},
 {rot:'Int no ataque (movimento)',ef:()=>[['atk',0]]});
uso(C,'Divinauta',0,'fora de Arton: voo 18m, sem respirar e imune a frio (Teletransporte e Viagem Planar já entram em Magias, sem componente)',{rot:'fora de Arton (voo 18m, imune a frio)',ef:()=>[['rd:frio',999],['deslv',18]]});

/* ---------- dano: Lançar as Cartas e Carta Prismática (janela 💥 Usar) ---------- */
const pdc=pdConf;
pdConf=function(p){const f=cur();if(p&&!p.dn&&f&&p.s==C){
  if(p.n=='Lançar as Cartas'){const op=[];for(let k=1;k<=lv4(f);k++)op.push({n:`+${k} PM: +${k}d8`,pm:k,add:k+'d8',grp:'lc'});
   return {d:'1d8+@int',pm:1,tp:'essencia',esc:'',ed:'',rs:'Reflexos (CD Int) reduz à metade',metade:true,pre:'cos-lc',op}}
  if(p.n=='Carta Prismática'){const fc=tem(f,'Potência Prismática')?12:8,h=cartas(f),op=[];
   for(let k=1;k<h;k++)op.push({n:`+${k} PM: +${k}d${fc}`,pm:k,add:k+'d'+fc,grp:'cp'});
   if(tem(f,'Disparo Múltiplo de Cartas')&&nv(f)>=6)op.push({n:`Disparo Múltiplo: até ${h} alvo(s) adicional(is) (+2 PM)`,pm:2,nota:`até ${h} alvos adicionais`});
   if(tem(f,'Jogar do Baralho'))op.push({n:'Jogar do Baralho (mundano, corte, sem PM)',pm:-1,tipo:'corte',grp:'jb',nota:'efeito mundano'});
   return {d:`1d${fc}+@int`,pm:1,tp:'essencia',esc:'',ed:'',rs:`Reflexos (CD Int) reduz à metade · alcance ${tem(f,'Potência Prismática')?'médio':'curto'} · máx. ${h} PM (cartas na mão)`,metade:true,pre:'cos-cp',op}}}
 return pdc.apply(this,arguments)};
const pdm=pdModelo;
pdModelo=function(){const m=pdm.apply(this,arguments);if(PD.p&&PD.p.s==C){const D=derive(PD.f);m.cd+=num(D.atr.int)-num(D.atr[(PD.f.aj&&PD.f.aj.cdAtr)||'int'])}return m};
/* Thwor: +CD nos efeitos de medo (aparece desmarcado na janela de magia, só para magia de medo) */
if(window.MJX&&MJX.lista){const l0=MJX.lista;MJX.lista=function(f,p){const L=l0.apply(this,arguments);try{
  if(f&&f.cosm&&X(f)&&mao(f).includes(16)&&nome(f,16)=='Thwor'&&p&&/\bmedo\b|amedront|apavor|assust/i.test(String(p.d||'')+' '+String(p.n||'')))
   L.push({n:'Thwor: CD de medo',on:false,v:0,dice:'',cd:aprim(f,16)?5:2,lim:0,auto:true,origem:'carta',nota:'efeito de medo'})}catch(e){}return L}}
/* Azgher (aura de 6 m) e Tenebra (visão no escuro 18 m) no token do VTT */
window.addEventListener('load',()=>{const vs0=window.vtSync;if(typeof vs0!='function')return;
 window.vtSync=function(){const r=vs0.apply(this,arguments);try{if(window.VT&&!VT.esp&&Array.isArray(VT.tokens)){let mud=false;
  VT.tokens.forEach(t=>{const f=typeof vtFicha=='function'?vtFicha(t):null;if(!f||!f.cosm||!X(f))return;const h=mao(f),ed=typeof vtPode=='function'?vtPode(t):true;let m=false;
   const az=h.includes(2)&&nome(f,2)=='Azgher',tn=h.includes(17)&&nome(f,17)=='Tenebra';
   if(az&&!t.luz){t.luz={r:6,d:0,cor:'#ffe9a8',i:100};t.luzC=1;m=true}else if(!az&&t.luzC){delete t.luz;delete t.luzC;m=true}
   if(tn&&!(t.vs>=18)&&t.vsA===undefined){t.vsA=+t.vs||0;t.vs=18;m=true}else if(!tn&&t.vsA!==undefined){if(t.vsA>0)t.vs=t.vsA;else delete t.vs;delete t.vsA;m=true}
   if(m){mud=true;if(ed&&typeof vtSalvaT=='function')vtSalvaT(t)}});
  if(mud&&typeof vtDraw=='function')vtDraw()}}catch(e){}return r}});
const limpa=(f,ks)=>{try{const u=f&&f.cosm&&f.cosm.um;if(!u)return;let m=false;ks.forEach(k=>{if(u[k]){delete u[k];m=true}});if(m){save();if(typeof renderFichas=='function')renderFichas()}}catch(e){}};
const at0=window.atacar;if(typeof at0=='function')window.atacar=function(f){const r=at0.apply(this,arguments);limpa(f,['glo']);return r};
const dn0=window.dano;if(typeof dn0=='function')window.dano=function(f){const r=dn0.apply(this,arguments);limpa(f,['glo2','rag','hyn']);return r};
const dv0=window.derive;if(typeof dv0=='function')window.derive=function(f){try{if(f&&f.cosm&&f.parc&&X(f)){const g=GRAU(f)+1;f.parc.forEach(p=>{if(p.cosA&&p.niv!=g)p.niv=g})}}catch(e){}return dv0.apply(this,arguments)};

/* ---------- integração com o combate do VTT ---------- */
/* Guerreiro Estelar: Int como atributo do ataque, calculada arma por arma (a base.js soma em bAtq) */
window.GEST={atq(f,w,atr,atA,lv){try{
 if(!f||!X(f)||!(f.ef||[]).some(e=>e.on&&String(e.pex||'').startsWith('mr|Cosmólogo|Guerreiro Estelar')))return 0;
 return Math.max(0,num(atr.int)-(num(atr[atA])+num(lv)))}catch(e){return 0}}};
const vttOk=()=>{try{return typeof VT=='object'&&!!VT&&Array.isArray(VT.tokens)&&!VT.esp}catch(e){return false}};
const fichaDe=t=>{try{return typeof vtFicha=='function'?vtFicha(t):null}catch(e){return null}};
const tokDe=f=>vttOk()?VT.tokens.find(t=>{const x=fichaDe(t);return x&&x.id==f.id})||null:null;
const nomeTok=t=>{try{return (typeof vtNm=='function'?vtNm(t):null)||t.nome||t.n||'Token'}catch(e){return 'Token'}};
const emCombate=()=>{try{return !!vtIni().on}catch(e){return false}};
const chatV=(t,d,tot,cls)=>{try{if(window.VX&&VX.chat)return VX.chat(t,d||'',tot||'',cls||'')}catch(e){}};
const podePV=t=>{try{return typeof vtPodePV=='function'?vtPodePV(t):true}catch(e){return false}};
const vn=(v,d)=>{const n=parseFloat(v);return isNaN(n)?d:n};
/* Lin-Wu: PV e PM temporários uma vez por cena (o token guarda a marca e o que deu; no fim da cena a marca cai e o que sobrou dos temporários sai) */
const linwuAplica=(f,t)=>{if(!X(f)||!mao(f).includes(8)||t.lwC)return false;
 const k=aprim(f,8)?lv4(f):0,pv=rdAux(passoDano('1d10',k)),pm=rdAux(passoDano('1d6',k));
 const dPV=pv>vn(t.pvt,0),dPM=pm>vn(t.pmt,0);t.lwC=1;t.lwV=dPV?pv:0;t.lwM=dPM?pm:0;if(typeof vtSalvaT=='function')vtSalvaT(t);
 if(dPV)vtAplica('pvt',pv,t.id);if(dPM)vtAplica('pmt',pm,t.id);
 chatV(`🃏 ${nomeTok(t)}: Lin-Wu`,`${passoDano('1d10',k)} e ${passoDano('1d6',k)}`,`+${pv} PV · +${pm} PM temp.`);return true};
/* Thyatis: cura acelerada no início de cada turno do portador, só com a iniciativa ligada */
const thyatisTurno=(f,t)=>{if(!X(f)||!mao(f).includes(18)||!emCombate())return;
 const q=aprim(f,18)?10:5,max=vn(t.pvm,0);if(max>0&&vn(t.pv,0)>=max)return;
 if(typeof vtmPvMuda=='function'&&podePV(t))vtmPvMuda(t.id,q,'cura','Thyatis · cura acelerada');
 else chatV(`🃏 ${nomeTok(t)}: Thyatis`,'cura acelerada',`+${q} PV`)};
window.COSMV={
 turno(t){const f=fichaDe(t);if(!f||!X(f))return;linwuAplica(f,t);thyatisTurno(f,t)},
 combate(cedo){if(!vttOk())return;let I;try{I=vtIni()}catch(e){return}
  (I.l||[]).forEach(id=>{const t=VT.tokens.find(x=>x.id==id),f=t&&fichaDe(t);if(f&&X(f))linwuAplica(f,t)});
  if(cedo)return;   /* ligada pelo ＋ antes de rolar a ordem: o turno do 1º começa quando a iniciativa for rolada */
  const a=I.t&&VT.tokens.find(x=>x.id==I.t);if(a)COSMV.turno(a)},
 /* quem entra na iniciativa já ligada começa o combate agora (Lin-Wu); se a entrada o deixa com a vez, o turno dele também começa (Thyatis) */
 entrou(ids,vez){if(!vttOk())return;(ids||[]).forEach(id=>{const t=VT.tokens.find(x=>x.id==id),f=t&&fichaDe(t);if(f&&X(f))linwuAplica(f,t)});
  if(vez){const a=VT.tokens.find(x=>x.id==vez);if(a)COSMV.turno(a)}},
 /* Lena: cura igual nas criaturas escolhidas (tokens selecionados) */
 curaAlvos(q){if(!vttOk()||!(q>0)||!window.VX||!VX.selecionados||typeof vtmPvMuda!='function')return;
  const L=VX.selecionados().filter(podePV);if(!L.length)return;const col=[];
  L.forEach(t=>vtmPvMuda(t.id,q,'cura','Lena',col));
  if(col.length&&typeof chPublicaGrupo=='function')chPublicaGrupo(col)},
 /* Sszzaas: o alvo (ou tokens selecionados, menos o próprio) perde PV direto, sem RD nem PV temporário */
 perdaAlvos(f,q){if(!vttOk()||!(q>0)||!window.VX||!VX.alvoLista)return;const eu=tokDe(f);
  VX.alvoLista().filter(t=>(!eu||t.id!=eu.id)&&podePV(t)).forEach(t=>{const a=vn(t.pv,0),b=a-q;vtAplica('pv',b,t.id);
   chatV(`🃏 Sszzaas: ${nomeTok(t)} perde ${q} PV`,t.hPV||t.hN?'':`PV ${a} → ${b}`,'−'+q,'fail')})}};
document.addEventListener('arton:combate',e=>{try{if(typeof vtGmI=='function'&&vtGmI())COSMV.combate(!!(e&&e.detail&&e.detail.cedo))}catch(err){}});
/* fim da cena (iniciativa desligada): Lin-Wu volta a valer, e os botões “próximo ataque/dano”, o Cemitério e o Aharadak são limpos */
document.addEventListener('arton:cena',()=>{try{
 const feitos=new Set();
 if(vttOk())VT.tokens.forEach(t=>{if(t.lwC||t.lwV||t.lwM){
  if(t.lwV&&vn(t.pvt,0)<=t.lwV)vtAplica('pvt',0,t.id);if(t.lwM&&vn(t.pmt,0)<=t.lwM)vtAplica('pmt',0,t.id);
  const f=fichaDe(t);if(f)feitos.add(f.id);delete t.lwC;delete t.lwV;delete t.lwM;if(typeof vtSalvaT=='function')vtSalvaT(t)}});
 let m=false;(typeof vtFichas=='function'?vtFichas():[]).forEach(f=>{if(!f||!f.cosm||(typeof vtFichaEd=='function'&&!vtFichaEd(f)))return;
  const c=f.cosm;if(c.lw){if(feitos.has(f.id))delete c.lw;else lwFim(f);m=true}
  if(c.cemUso||Object.keys(c.um||{}).length||(f.ef||[]).some(e=>e.pex=='cos|aha')){c.cemUso=0;c.um={};f.ef=(f.ef||[]).filter(e=>e.pex!='cos|aha');m=true}});
 if(m){save();if(typeof renderFichas=='function')renderFichas()}}catch(e){}});
})();
