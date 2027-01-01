/* =====================================================================
   BÁRBARO e variantes (Machado de Pedra, Presa de Sangue, Mitos Antigo, Prazeres):
   passivos (PA), botões (PEXT), Fúria com gatilhos e brados.
   As linhas da janela de rolagem ficam em tabela-poderes.js (bloco “Bárbaro”).
   Não controlados pelo site: duração em rodadas, “1×/rodada”, ações e alvos.
   ===================================================================== */
const BRB=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const algum=(f,...L)=>L.some(n=>tem(f,n));
const total=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const nv=f=>(f.classes||[]).filter(c=>/^(Bárbaro|Machado de Pedra|Presa de Sangue)/.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||total(f);
/* índice da opção de Fúria ativa (0 = 2 PM) ou null */
const furiaJ=f=>{const v=f&&f.tabp&&f.tabp['cena|Fúria'];return typeof v=='number'?v:v===true?0:null};
const ativa=f=>furiaJ(f)!==null;
const dobro=f=>tem(f,'Fúria Titânica')?2:1;
const bonus=f=>ativa(f)?dobro(f)*(2+furiaJ(f)):0;
const pesada=f=>!!(typeof paPes=='function'&&paPes(f))&&!tem(f,'Tanque de Guerra');
/* Fúria Primitiva (Machado de Pedra): −1 PM sem armadura e com arma da habilidade */
const MACHADO=/adaga|azagaia|clava|funda|lança|machadinha|tacape|desarmado|mordida|garra|chifre|cauda|casco/i;
const desconto=(f,w)=>{if(!tem(f,'Fúria Primitiva')||(f.inv||[]).some(i=>i.eq&&i.tipo=='armadura'))return 0;
 const armas=w?[w]:(f.inv||[]).filter(i=>i.eq&&i.tipo=='arma');return !armas.length||armas.some(a=>a.nat||MACHADO.test(a.n))?1:0};
const conexao=f=>{const n=nv(f);return n<3?0:(1+Math.floor((n-3)/6))*(ativa(f)&&tem(f,'Ascenção Tribal')?2:1)};
const sabJaConta=f=>(f.aj&&(f.aj.pmAtr===false||(f.aj.pmAtrX||[]).includes('sab')))||(f.classes||[]).some(c=>/^(cl[ée]rigo|druida)/i.test(c.n||''));

/* ---------- passivos ---------- */
if(typeof PA!='undefined'){
 const ferro=f=>pesada(f)?{}:{def:tem(f,'Pele de Aço')?8:4};
 const totem=(f,atr)=>sabJaConta(f)?{}:{pm:atr.sab};
 Object.assign(PA,{
  'Pele de Ferro':ferro,
  'Fúria da Savana':()=>({desl:3}),
  'Totem Espiritual':totem,
  'Totemista Tribal':totem,
  'Conexão Espiritual':f=>({pm:Math.max(0,Math.floor((nv(f)-1)/2))}),
  /* só a habilidade do Machado de Pedra; o poder de mesmo nome (Mitos) é uma linha de rolagem */
  'Resiliência Primal':(f,atr,p)=>{const n=nv(f);return p&&p.t=='ability'&&n>=5?{rd:Math.min(15,3+3*Math.floor((n-5)/3))}:{}},
  'Rigidez Selvagem':f=>{const b=bonus(f);return b?{def:b,rd:b,'sk:fort':b}:{}},
  'Aversão Mágica':()=>({'rd:magico':10}),
  'Tatuagens de Sangue':f=>({rd:num(f.brbTat)}),
  'Tesão Furioso':f=>({rd:num(f.brbTes)})});
 Object.assign(PA_ROT,{'sk:fort':'Fortitude','rd:magico':'RD mágico'});
 /* o efeito fixo (RD 3) gerado para “Resiliência Primal” não serve: a habilidade escala e o poder não dá RD */
 if(window.EFAUTO)delete window.EFAUTO['Resiliência Primal'];
}

/* ---------- gatilhos ao entrar e sair da Fúria ---------- */
function pvTemp(f,n,motivo){if(!(n>0)||!f.pv)return;f.pv.t=Math.max(num(f.pv.t),n);if(typeof toast=='function')toast(`${motivo}: ${n} PV temporários`)}
function sync(f,D){
 if(!f||!Array.isArray(f.pod))return;
 if(ativa(f)&&!f.brbF){f.brbF=1;
  if(tem(f,'Alma de Bronze'))pvTemp(f,D.nivel+D.atr.for,'Alma de Bronze');
  if(tem(f,'Fúria Primitiva')&&!f.tabp['cena|brbPrim']){f.tabp['cena|brbPrim']=true;pvTemp(f,D.nivel+D.atr.con,'Fúria Primitiva')}}
 else if(!ativa(f)&&f.brbF){delete f.brbF;delete f.brbRust;f.ef=(f.ef||[]).filter(e=>e.pex!='brbF')}}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){
 /* tira o RD fixo antigo de fichas que já receberam o efeito automático */
 try{for(const p of f.pod||[])if(p.n=='Resiliência Primal'&&p.au&&p.au.length&&p.au.every(e=>e.gen===1))delete p.au}catch(e){}
 const antes=!!f.brbF,D=d0.apply(this,arguments);
 try{sync(f,D);if(antes!=!!f.brbF)return d0.apply(this,arguments)}catch(e){console.warn(e)}
 return D};

/* ---------- usos simples: [PM, efeito na ficha, lembrete] ---------- */
const SIMPLES={
 'Ímpeto (Bárbaro)':[1,['desl',6],'+6 m de deslocamento por 1 rodada'],
 'Fúria Raivosa':[1,null,'a Fúria não termina nesta rodada'],
 'Vocalização Gritante':[0,null,'após lançar uma magia, use um brado como ação livre (1/rodada)']};
function simples(f,n){const u=SIMPLES[n];if(!u||!tem(f,n))return;const pex='brb:'+n;
 if(u[1]&&(f.ef||[]).some(e=>e.pex==pex&&e.on)){f.ef=f.ef.filter(e=>e.pex!=pex)}
 else{if(!paga(f,n,u[0]))return;if(u[1])efeito(f,n,u[1][0],u[1][1],pex);log(n,u[0]+' PM',u[2],'usado')}
 save();renderFichas()}
/* Absorver Intenções: +1 PM temporário por gatilho, até o nível, por cena */
function absorver(f){const D=derive(f),m=f.tabp||(f.tabp={}),k='cena|brbAbs',ja=num(m[k]);if(ja>=D.nivel)return toast('Limite da cena atingido');
 m[k]=ja+1;f.pm.t=num(f.pm.t)+1;log('Absorver Intenções','PM temporário','reduziu dano ou curou','+1');save();renderFichas()}

/* ---------- brados ---------- [atributo da CD, resistência, dado por PM, dano fixo, efeito] */
const BRADOS={
 'Brado Assustador':{txt:'inimigos no alcance ficam vulneráveis até o fim da cena'},
 'Brado: Assombroso':{at:'con',res:'Vontade',porPM:'1d6',txt:'dano psíquico (resistência reduz à metade)'},
 'Brado: Retardante':{txt:'criaturas escolhidas ficam lentas por 1 rodada'},
 'Brado: Sísmico':{at:'for',res:'Fortitude',txt:'vulneráveis 1d4 rodadas e caídas (resistência: só vulneráveis por 1 rodada); já vulneráveis ficam desprevenidas'},
 'Brado: Ensurdecedor':{at:'con',res:'Fortitude',porPM:'1d8',txt:'dano de impacto e surdez (resistência reduz à metade e evita a condição)'},
 'Brado: Fulmegante':{at:'sab',res:'Fortitude',dano:'2d6',txt:'dano de fogo e em chamas (resistência reduz à metade e evita a condição)'},
 'Brado: Provocador':{at:'con',res:'Vontade',txt:'inimigos devem atacar você até seu próximo turno'},
 'Brado: Rugido da Âncora (Antigo)':{at:'con',res:'Vontade',txt:'inimigos devem atacar você até o fim da rodada'}};
const op={};   /* escolhas da janela, por nome */
const maxPM=D=>Math.max(1,D.atr.con);
const log=(a,b,c,d)=>{if(typeof logRoll=='function')logRoll(a,b,c,d)};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
function efeito(f,n,alvo,v,pex){f.ef=f.ef||[];f.ef=f.ef.filter(e=>!(e.pex==pex&&e.alvo==alvo&&e.n==n));f.ef.push({n,alvo,v,on:true,cena:true,pex})}
function brado(f,n){const b=BRADOS[n];if(!b||!tem(f,n))return;const D=derive(f);
 const prov=n=='Brado: Provocador',martir=prov&&op.martir&&algum(f,'Provocação do Martír');
 const q=b.porPM?Math.min(maxPM(D),Math.max(1,+op[n]||1)):1,pm=q+(martir?2:0);
 if(!paga(f,n,pm))return;
 const cd=b.res?10+D.meio+D.atr[b.at]+(PEXT.cdExtra?PEXT.cdExtra(f,D):0)+(tem(f,'Ampliar Brado')?2:0)+(martir?5:0):0;
 const cab=[pm+' PM',b.res?`${b.res} CD ${cd}`:'',tem(f,'Ampliar Brado')?'alcance médio':'alcance curto'].filter(Boolean).join(' · ');
 const dado=b.porPM?b.porPM.replace(/^1/,q):b.dano;
 if(dado){const r=rolar(dado,1);log(n,cab,b.txt+' · '+r.det,r.tot)}else log(n,cab,b.txt,'usado');
 if(martir){efeito(f,'Provocação do Martír (até seu próximo turno)','rd',10,'brb')}
 if((n=='Brado: Rugido da Âncora (Antigo)')&&op.ancora&&tem(f,'Âncora Pesada (Antigo)'))efeito(f,'Âncora Pesada (até seu próximo turno)','rd',10,'brb');
 if(ativa(f)&&tem(f,'Recuperação Gutural'))pvTemp(f,Math.floor(D.nivel/2)+D.atr.for,'Recuperação Gutural');
 save();renderFichas()}

/* ---------- Fúria e demais ações ---------- */
function entrar(f){if(ativa(f))return;const n=nv(f),j=Math.min(+op.furia||0,Math.floor((n-1)/5)),
  campeao=op.campeao&&algum(f,'Campeão Espiritual','Campeão Espiritual (Antigo)');
 if(!paga(f,'Fúria',2+j-desconto(f)+(campeao?3:0)))return;
 (f.tabp=f.tabp||{})['cena|Fúria']=j;
 if(campeao)for(const x of ['Campeão Espiritual','Campeão Espiritual (Antigo)'])if(tem(f,x))f.tabp['cena|'+x]=true;
 derive(f);save();renderFichas()}
function sair(f){for(const k of Object.keys(f.tabp||{}))if(/^cena\|(Fúria|Campeão Espiritual)/.test(k))delete f.tabp[k];derive(f);save();renderFichas()}
function vigor(f){const D=derive(f),q=Math.min(maxPM(D),Math.max(1,+op.vigor||1));if(!paga(f,'Vigor Primal',q))return;
 const r=rolar(q+'d12',1);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+r.tot);log('Vigor Primal',q+'d12 · '+q+' PM',r.det,r.tot);
 const lim=tem(f,'Baluarte Primal (Antigo)')?Math.min(q,D.nivel):tem(f,'Resiliência Primal')&&(f.pod||[]).some(p=>p.n=='Resiliência Primal'&&p.t!='ability')?q:0;
 if(lim)efeito(f,'Resiliência Primal (até seu próximo turno)','res',lim,'brb');
 save();renderFichas()}
function aperfeicoada(f,a){if(!ativa(f))return;const ja=(f.ef||[]).some(e=>e.n=='Fúria Aperfeiçoada');
 if(ja||!paga(f,'Fúria Aperfeiçoada',2))return;efeito(f,'Fúria Aperfeiçoada','atr:'+a,2*dobro(f),'brbF');save();renderFichas()}
function tempestade(f){if(!ativa(f))return;const n=tem(f,'Tempestade Furiosa')?'Tempestade Furiosa':'Tempestade Furiosa (Antigo)';
 if(!f.brbTemp){if(!paga(f,n,2))return;f.brbTemp=2+furiaJ(f)-desconto(f)+2}
 const D=derive(f),r=rolar(f.brbTemp+'d8',1);log(n,`Fortitude CD ${10+D.meio+D.atr.sab} reduz à metade · eletricidade`,r.det,r.tot);save();renderFichas()}
function atropelar(f){const r=rolar('1d12',1);log('Investida Imprudente: atropelamento','impacto, se perder o teste de empurrar (e cai)',r.det,r.tot)}
function rustica(f){if(!ativa(f)||f.brbRust||!paga(f,'Fúria Rústica',5))return;f.brbRust=1;log('Fúria Rústica','5 PM','Cura Acelerada 10 e um ataque desarmado adicional ao agredir','ativa');save();renderFichas()}
function curar(f,v,n){const D=derive(f);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+v);log(n,'início do turno','Cura Acelerada',v);save();renderFichas()}
/* Espiritualista: a magia adicional é definida pelo animal */
const ESP={Coruja:'Augúrio',Corvo:'Voz Divina',Falcão:'Mapear',Grifo:'Físico Divino',Lobo:'Localização',Raposa:'Camuflagem Ilusória',Tartaruga:'Vestimenta da Fé',Urso:'Soco de Arsenal'};
function animal(f,a){f.mag=(f.mag||[]).filter(m=>m.pex!='Espiritualista');const s=(CATALOGO.mag||[]).find(x=>x.n==ESP[a]);
 if(s&&!f.mag.some(x=>x.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:'Espiritualista'});f.brbAnimal=a;save();renderFichas()}

const bt=(a,rot,on)=>`<button type="button" class="mini${on?' on':''}" data-brb="${esc(a)}">${esc(rot)}</button>`;
const sel=(k,L,v,rot)=>`<select data-brbs="${esc(k)}" aria-label="${esc(rot)}">${L.map(([x,t])=>`<option value="${esc(x)}"${String(x)==String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
const ck=(k,rot)=>`<label><input type="checkbox" data-brbs="${k}"${op[k]?' checked':''}> ${esc(rot)}</label>`;
const faixa=n=>Array.from({length:n},(_,i)=>[i+1,(i+1)+' PM']);
function html(f){
 if(!f||!Array.isArray(f.pod))return '';
 const L=[],temF=tem(f,'Fúria'),brados=Object.keys(BRADOS).filter(n=>tem(f,n));
 const outros=algum(f,'Absorver Intenções',...Object.keys(SIMPLES),'Vigor Primal','Espiritualista','Tesão Furioso','Tatuagens de Sangue','Carroça sem Trobo','Investida Desgorvenada (Antigo)');
 if(!temF&&!brados.length&&!outros)return '';
 let D;try{D=derive(f)}catch(e){return ''}
 if(temF){const on=ativa(f),n=nv(f);
  if(!on){L.push(sel('furia',Array.from({length:1+Math.floor((n-1)/5)},(_,j)=>[j,`${2+j-desconto(f)} PM: +${dobro(f)*(2+j)}`]),op.furia||0,'PM da Fúria')+' '+bt('entrar','Entrar em Fúria')+
     (algum(f,'Campeão Espiritual','Campeão Espiritual (Antigo)')?' '+ck('campeao','Campeão Espiritual (+3 PM)'):''))}
  else{L.push(`<b>Em Fúria (+${bonus(f)})</b> `+bt('sair','Encerrar Fúria'));
   if(tem(f,'Fúria Aperfeiçoada'))L.push('Fúria Aperfeiçoada (2 PM): '+bt('apf:for','Força',(f.ef||[]).some(e=>e.n=='Fúria Aperfeiçoada'&&e.alvo=='atr:for'))+' '+bt('apf:des','Destreza',(f.ef||[]).some(e=>e.n=='Fúria Aperfeiçoada'&&e.alvo=='atr:des')));
   if(algum(f,'Tempestade Furiosa','Tempestade Furiosa (Antigo)'))L.push(bt('tempestade',f.brbTemp?`Tempestade: dano (${f.brbTemp}d8)`:'Tempestade Furiosa (+2 PM)'));
   if(tem(f,'Fúria Rústica'))L.push(f.brbRust?bt('cura10','Fúria Rústica: curar 10 PV'):bt('rustica','Fúria Rústica (5 PM)'));
   if(tem(f,'Regeneração Sobrenatural')&&num(f.pv.v)<D.pvMax/2)L.push(bt('cura5','Regeneração: curar 5 PV'));
   const lemb=[['Espírito Inquebrável','não cai inconsciente a 0 PV'],['Músculos de Adamante',pesada(f)?'':'fortificação 50%'],['Corpo Fortificado (Antigo)','fortificação 25%'],
    ['Ímpeto Furioso','1º turno: ação de movimento extra'],['Ímpeto Furioso (Antigo)','1º turno: mova 6m junto com a Fúria'],['Talhos Invisíveis','com Campeão Espiritual, 1/rodada: ataque em cone de 6m']]
    .filter(([x,t])=>t&&tem(f,x)).map(([x,t])=>x+': '+t);
   if(lemb.length)L.push(`<small>${esc(lemb.join(' · '))}</small>`)}}
 for(const n of Object.keys(SIMPLES))if(tem(f,n))L.push(bt('uso:'+n,`${n} (${SIMPLES[n][0]} PM)`,(f.ef||[]).some(e=>e.pex=='brb:'+n&&e.on)));
 if(tem(f,'Absorver Intenções'))L.push(bt('abs','Absorver Intenções: +1 PM temp.'));
 for(const n of brados){const b=BRADOS[n];
  L.push((b.porPM?sel(n,faixa(maxPM(D)),op[n]||1,'PM de '+n)+' ':'')+bt('brado:'+n,n+(b.porPM?'':' (1 PM)'))+
   (n=='Brado: Provocador'&&tem(f,'Provocação do Martír')?' '+ck('martir','Mártir (+2 PM)'):'')+
   (n=='Brado: Rugido da Âncora (Antigo)'&&tem(f,'Âncora Pesada (Antigo)')?' '+ck('ancora','Âncora Pesada (RD 10)'):''))}
 if(tem(f,'Vigor Primal'))L.push(sel('vigor',faixa(maxPM(D)),op.vigor||1,'PM do Vigor Primal')+' '+bt('vigor','Vigor Primal'));
 if(algum(f,'Carroça sem Trobo','Investida Desgorvenada (Antigo)'))L.push(bt('atropelar','Atropelamento (1d12)'));
 if(tem(f,'Tatuagens de Sangue')){const lim=Math.max(0,D.atr.sab)*(ativa(f)&&tem(f,'Ascenção Tribal')?2:1);
  L.push(`Tatuagens de Sangue: RD ${num(f.brbTat)}/${lim} `+bt('tat+','Lancei magia')+' '+bt('tat0','Fim da cena'))}
 if(tem(f,'Espiritualista'))L.push('Magia do Espiritualista: '+sel('animal',[['','escolha o animal…'],...Object.entries(ESP).map(([a,m])=>[a,a+' ('+m+')'])],f.brbAnimal||'','Animal totêmico'));
 if(tem(f,'Tesão Furioso'))L.push('Tesão Furioso: '+sel('tesao',[[0,'sem bônus'],...[1,2,3,4,5,6].map(v=>[v,'+'+v+' (estímulo '+(11+5*v)+'+)'])],num(f.brbTes),'Bônus do estímulo'));
 return L.map(x=>`<p class="dica">${x}</p>`).join('')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}

document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-brbs]'),f=s&&cur();if(!f)return;const k=s.dataset.brbs;
 if(k=='animal')return animal(f,s.value);
 if(k=='tesao'){f.brbTes=+s.value;save();return renderFichas()}
 op[k]=s.type=='checkbox'?s.checked:s.value});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-brb]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.brb.split(':'),x=r.join(':');
 if(a=='uso')simples(f,x);else if(a=='abs')absorver(f);else if(a=='brado')brado(f,x);else if(a=='entrar')entrar(f);else if(a=='sair'){delete f.brbTemp;sair(f)}else if(a=='vigor')vigor(f);else if(a=='apf')aperfeicoada(f,x);
 else if(a=='tempestade')tempestade(f);else if(a=='atropelar')atropelar(f);else if(a=='rustica')rustica(f);else if(a=='cura10')curar(f,10,'Fúria Rústica');else if(a=='cura5')curar(f,5,'Regeneração Sobrenatural');
 else if(a=='tat+'){const D=derive(f);f.brbTat=Math.min(Math.max(0,D.atr.sab)*(ativa(f)&&tem(f,'Ascenção Tribal')?2:1),num(f.brbTat)+1);save();renderFichas()}
 else if(a=='tat0'){f.brbTat=0;save();renderFichas()}});
document.addEventListener('arton:cena',()=>{try{const f=cur();if(f){delete f.brbTemp;delete f.brbTat}}catch(e){}});

/* Espírito Inquebrável: em fúria, o token a 0 PV não ganha Inconsciente (até −½ PV máximos) */
const inquebravel=t=>{try{const f=vtFicha(t);return !!f&&ativa(f)&&tem(f,'Espírito Inquebrável')&&+t.pv>-Math.floor(+t.pvm/2)}catch(e){return false}};
return {nv,ativa,bonus,desconto,conexao,sync,html,brado,entrar,sair,vigor,inquebravel,BRADOS};
})();
