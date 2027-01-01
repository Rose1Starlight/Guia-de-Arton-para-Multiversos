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

/* ---------- Fúria Elemental: elemento escolhido uma vez ---------- */
const ELEM={acido:'ácido',eletr:'eletricidade',fogo:'fogo',frio:'frio'};
const elemNome=f=>ELEM[f&&f.brbElem]?'dano de '+ELEM[f.brbElem]:'escolha o elemento na ficha';
if(typeof PA!='undefined'){
 /* Tatuagens de Sangue: com Fúria Elemental, imune ao elemento enquanto em fúria (999 = imune) */
 PA['Tatuagens de Sangue']=f=>({rd:num(f.brbTat),...(ativa(f)&&tem(f,'Fúria Elemental')&&ELEM[f.brbElem]?{['rd:'+f.brbElem]:999}:{})});
 Object.assign(PA_ROT,{'rd:acido':'RD ácido','rd:eletr':'RD eletricidade','rd:fogo':'RD fogo','rd:frio':'RD frio'});
}

/* ---------- Beberrão Selvagem: preparado na boca, 3 cargas ---------- */
const preparados=()=>typeof ALQ=='object'?Object.entries(ALQ.tabela).filter(([,v])=>!v[3]):[];
const nomeAlq=k=>k.replace(/^./,c=>c.toUpperCase()).replace('Acido','Ácido').replace('alquimico','alquímico').replace('Agua benta','Água benta').replace('Santa granada de mao','Santa granada de mão');
const doInventario=(f,k)=>(f.inv||[]).find(i=>norm(i.n||'').replace(/\s*\(.*\)$/,'').trim()==k&&(i.q===undefined||num(i.q)>0));
const bebida=f=>f&&f.brbBeb&&f.brbBeb.c>0?f.brbBeb:null;
function ingerir(f,k){const a=preparados().find(x=>x[0]==k);if(!a)return toast('Escolha o preparado');
 const it=doInventario(f,k);
 if(it){if(num(it.q)>1)it.q=num(it.q)-1;else f.inv=f.inv.filter(x=>x!==it)}
 f.brbBeb={n:nomeAlq(k),d:a[1][0],tp:a[1][1],c:3};
 log('Beberrão Selvagem','ação de movimento · 3 cargas',`${f.brbBeb.n} (${a[1][0]})${it?' · 1 item gasto do inventário':' · não estava no inventário'}`,'pronto');save();renderFichas()}
function bebeu(f){const b=bebida(f);if(!b)return;b.c--;if(b.c<=0){delete f.brbBeb;toast('Beberrão Selvagem: acabaram as cargas')}save();renderFichas()}

/* ---------- gatilhos usados pela janela de rolagem ---------- */
function absorverAuto(f){if(!tem(f,'Absorver Intenções'))return;const D=derive(f),m=f.tabp||(f.tabp={}),k='cena|brbAbs',ja=num(m[k]);if(ja>=D.nivel)return;
 m[k]=ja+1;f.pm.t=num(f.pm.t)+1;if(typeof toast=='function')toast('Absorver Intenções: +1 PM temporário')}
function sede(f){const D=derive(f);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+10);f.pm.v=Math.min(D.pmMax,num(f.pm.v)+2);
 log('Sede Sanguinária','crítico ou queda em fúria','+10 PV e +2 PM','+10 PV');absorverAuto(f);save();renderFichas()}
function ancestral(f){const L=f.invoc||[],i=L.findIndex(c=>c.src=='Invocar os Ancestrais');
 if(i<0)return toast('Nenhum ancestral invocado: invoque em Invocações no mapa');
 const [c]=L.splice(i,1);
 if(typeof VT!='undefined'&&VT.tokens){const T=VT.tokens.filter(t=>t.invk==f.id+':'+c.k);
  T.forEach(x=>{if(VT.cid)NV.sb.from('vtt_tokens').delete().eq('id',x.id).then(r=>r.error&&vtErro(r.error))});
  if(T.length){VT.tokens=VT.tokens.filter(x=>!T.includes(x));try{vtDraw()}catch(e){}}}
 log('Invocar os Ancestrais','1 ancestral gasto','ataque adicional',L.filter(x=>x.src=='Invocar os Ancestrais').length+' restante(s)');save()}
/* crítico ou queda fora da janela de rolagem */
function golpe(f){if(!ativa(f))return;
 if(tem(f,'Sede Sanguinária'))sede(f);
 if(tem(f,'Sangue dos Inimigos')){const N=f.tabn||(f.tabn={}),g=N['Sangue dos Inimigos']||{n:0};N['Sangue dos Inimigos']={...g,n:Math.min(nv(f),num(g.n)+1)};log('Sangue dos Inimigos','+1 cumulativo em ataque e dano','',  '+'+N['Sangue dos Inimigos'].n)}
 const liv=['Brado Vitorioso','Impulso Morticida'].filter(n=>tem(f,n));if(liv.length&&typeof toast=='function')toast(liv.join(' e ')+': disponível como ação livre');
 save();renderFichas()}
/* curas que valem no início do turno (o VTT oferece o botão) */
const curas=(f,t)=>{if(!ativa(f))return [];const L=[];
 if(tem(f,'Regeneração Sobrenatural')&&t&&+t.pv<+t.pvm/2)L.push(['Regeneração Sobrenatural',5]);
 if(f.brbRust&&tem(f,'Fúria Rústica'))L.push(['Fúria Rústica',10]);
 return L};
/* Tatuagens de Sangue: cada magia lançada soma 1 de RD */
const limTat=(f,D)=>Math.max(0,D.atr.sab)*(ativa(f)&&tem(f,'Ascenção Tribal')?2:1);
document.addEventListener('arton:magia',e=>{try{const f=e.detail&&e.detail.f;if(!f||!tem(f,'Tatuagens de Sangue'))return;
 const v=Math.min(limTat(f,derive(f)),num(f.brbTat)+1);if(v!=num(f.brbTat)){f.brbTat=v;save();if(typeof toast=='function')toast('Tatuagens de Sangue: RD '+v)}}catch(x){console.warn(x)}});

/* ---------- condições dos brados nos tokens do mapa ---------- */
const CONDS={'Brado Assustador':[['Assustar',['vulneravel']]],
 'Brado: Retardante':[['Retardar (1 rodada)',['lento'],1]],
 'Brado: Sísmico':[['Quem falhou',['vulneravel','caido'],'1d4'],['Quem passou',['vulneravel'],1]],
 'Brado: Ensurdecedor':[['Quem falhou',['surdo']]],
 'Brado: Fulmegante':[['Quem falhou',['chamas']]]};
function alvosBrado(f,n){const L=CONDS[n];if(!L||typeof VT=='undefined'||!VT.open||typeof vtToks!='function'||!window.VX||!VX.poeCond)return;
 const toks=vtToks().filter(t=>{const x=fichaDe(t);return !x||x.id!=f.id});if(!toks.length)return;
 document.getElementById('brbalv')?.remove();const c=document.createElement('div');c.id='brbalv';c.setAttribute('role','dialog');
 c.style.cssText='position:fixed;left:12px;top:70px;z-index:10050;max-width:min(320px,92vw);max-height:70vh;overflow:auto;padding:12px;border-radius:10px;border:1px solid var(--line,#6668);background:var(--card,#222);color:var(--ink,#eee);box-shadow:0 8px 30px #0008';
 c.innerHTML=`<b>📣 ${esc(n)}</b>`+toks.map(t=>`<label style="display:block"><input type="checkbox" value="${esc(t.id)}"> ${esc(t.nome||'token')}</label>`).join('')+
  '<p>'+L.map((o,i)=>`<button type="button" class="mini" data-bc="${i}">${esc(o[0])}</button>`).join(' ')+' <button type="button" class="mini" data-bc="x">Fechar</button></p>';
 c.onclick=e=>{const b=e.target.closest('[data-bc]');if(!b)return;if(b.dataset.bc=='x')return c.remove();
  const [,ids,dur]=L[+b.dataset.bc],marc=[...c.querySelectorAll('input:checked')];if(!marc.length)return toast('Marque os alvos');
  marc.forEach(i=>{const t=vtToks().find(x=>String(x.id)==i.value);if(!t)return;
   const r=dur=='1d4'?rolar('1d4',1).tot:dur,ja=(t.cond||[]).some(x=>x.id=='vulneravel');
   ids.forEach(id=>VX.poeCond(t,id,r));
   if(n=='Brado: Sísmico'&&ja)VX.poeCond(t,'desprevenido',r);
   i.checked=false;i.parentElement.style.opacity=.5});
  vtDraw();toast('Condição aplicada em '+marc.length+' alvo(s)')};
 document.body.append(c)}

/* ---------- gatilhos ao entrar e sair da Fúria ---------- */
function pvTemp(f,n,motivo){if(!(n>0)||!f.pv)return;f.pv.t=Math.max(num(f.pv.t),n);setTimeout(()=>{absorverAuto(f);save();renderFichas()},0);if(typeof toast=='function')toast(`${motivo}: ${n} PV temporários`)}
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
 else{if(!paga(f,n,u[0]))return;if(u[1])efeito(f,n,u[1][0],u[1][1],pex,1);log(n,u[0]+' PM',u[2],'usado')}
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
function efeito(f,n,alvo,v,pex,rod){f.ef=f.ef||[];f.ef=f.ef.filter(e=>!(e.pex==pex&&e.alvo==alvo&&e.n==n));f.ef.push({n,alvo,v,on:true,cena:true,pex,...(rod?{rod}:{})})}
function brado(f,n){const b=BRADOS[n];if(!b||!tem(f,n))return;const D=derive(f);
 const prov=n=='Brado: Provocador',martir=prov&&op.martir&&algum(f,'Provocação do Martír');
 const q=b.porPM?Math.min(maxPM(D),Math.max(1,+op[n]||1)):1,pm=q+(martir?2:0);
 if(!paga(f,n,pm))return;
 const cd=b.res?10+D.meio+D.atr[b.at]+(PEXT.cdExtra?PEXT.cdExtra(f,D):0)+(tem(f,'Ampliar Brado')?2:0)+(martir?5:0)+(op.impio&&tem(f,'Impiedoso')?2:0):0;
 const cab=[pm+' PM',b.res?`${b.res} CD ${cd}`:'',tem(f,'Ampliar Brado')?'alcance médio':'alcance curto'].filter(Boolean).join(' · ');
 const dado=b.porPM?b.porPM.replace(/^1/,q):b.dano;
 if(dado){const r=rolar(dado,1);log(n,cab,b.txt+' · '+r.det,r.tot)}else log(n,cab,b.txt,'usado');
 if(martir){efeito(f,'Provocação do Martír (até seu próximo turno)','rd',10,'brb',1);absorverAuto(f)}
 if((n=='Brado: Rugido da Âncora (Antigo)')&&op.ancora&&tem(f,'Âncora Pesada (Antigo)'))efeito(f,'Âncora Pesada (até seu próximo turno)','rd',10,'brb',1);
 alvosBrado(f,n);
 if(ativa(f)&&tem(f,'Recuperação Gutural'))pvTemp(f,Math.floor(D.nivel/2)+D.atr.for,'Recuperação Gutural');
 save();renderFichas()}

/* ---------- duração em turnos ---------- */
function novoTurno(f){if(!(f.ef||[]).some(e=>e.rod))return false;f.ef=f.ef.filter(e=>!e.rod||--e.rod>0);return true}
/* chamado pelo VTT no início do turno de cada token */
function turno(t){try{const f=vtFicha(t);if(f&&vtFichaEd(f)&&novoTurno(f)){save();renderFichas()}}catch(e){console.warn(e)}}

/* ---------- animais totêmicos e magias ---------- */
const TOTEM={Coruja:'Orientação',Corvo:'Visão Mística',Falcão:'Detectar Ameaças',Grifo:'Primor Atlético',Lobo:'Concentração de Combate',Raposa:'Imagem Espelhada',Tartaruga:'Armadura Arcana',Urso:'Vitalidade Fantasma'};
const ESCOLAS={Tartaruga:'abj',Touro:'abj',Coruja:'adv',Corvo:'adv',Aranha:'con',Texugo:'con',Inseto:'enc',Leão:'enc',Dragão:'evo',Lobo:'evo',Falcão:'ilu',Raposa:'ilu',Serpente:'nec',Urso:'nec',Grifo:'tra',Rinoceronte:'tra'};
const magia=n=>(CATALOGO.mag||[]).find(m=>m.n==n);
function poeMagia(f,nome,pex){f.mag=(f.mag||[]).filter(m=>m.pex!=pex);const s=nome&&magia(nome);
 if(s&&!f.mag.some(m=>m.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex});save();renderFichas()}
function totem(f,a){f.brbTotem=a;poeMagia(f,TOTEM[a],'Totem Espiritual')}
const escolhidos=f=>Object.keys(ESCOLAS).filter(a=>tem(f,'Animal totêmico: '+a));
const animaisPS=f=>{const L=escolhidos(f);return L.length?L:ESCOLAS[f.brbPS]?[f.brbPS]:[]};
/* vagas: [chave, rótulo, círculo máximo, círculo mínimo, só divinas] */
function vagas(f){const n=nv(f),L=[['c1','1º círculo',1,1]];
 if(n>=6)L.push(['c2','6º nível (até 2º)',2,1]);if(n>=10)L.push(['c3','10º nível (até 3º)',3,1]);
 if(tem(f,'Ascenção Tribal'))L.push(['c4','Ascensão (4º)',4,4],['d1','Ascensão divina',2,1,1],['d2','Ascensão divina',2,1,1]);
 return L}
const opcoes=(f,[,,max,min,div])=>{const es=animaisPS(f).map(a=>ESCOLAS[a]);
 return (CATALOGO.mag||[]).filter(m=>es.includes(m.es)&&+m.ci<=max&&+m.ci>=min&&(!div||m.t!='arc')).sort((a,b)=>a.ci-b.ci||a.n.localeCompare(b.n))};

/* ---------- defesas especiais ---------- */
const fichaDe=t=>{try{return vtFicha(t)}catch(e){return null}};
const semSurpresa=t=>{const f=fichaDe(t);return !!f&&algum(f,'Esquiva Sobrenatural','Esquiva Sobrenatural (Bárbaro)','Esquiva Sobrenatural (Ladino)')};
const evasaoMagica=t=>{const f=fichaDe(t);return !!f&&tem(f,'Aversão Mágica')};
const fortif=f=>!ativa(f)?0:tem(f,'Músculos de Adamante')&&!pesada(f)?50:tem(f,'Corpo Fortificado (Antigo)')?25:0;
function critico(f){const p=fortif(f);if(!p)return;const r=rolar('1d100',1);
 log('Fortificação '+p+'%',r.tot<=p?'o crítico é ignorado: dano normal':'o crítico vale',r.det,r.tot)}
function imprudente(f){efeito(f,'Investida Imprudente (até seu próximo turno)','def',-5,'brb',1);save();renderFichas()}
/* Briga do Pugilismo Tribal, usando o nível de bárbaro */
const briga=f=>{if(!tem(f,'Pugilismo Tribal'))return '';const n=nv(f);return n>=20?'2d10':n>=17?'2d8':n>=13?'2d6':n>=9?'1d10':n>=5?'1d8':'1d6'};

/* ---------- Fúria e demais ações ---------- */
function entrar(f){if(ativa(f))return;const n=nv(f),j=Math.min(+op.furia||0,Math.floor((n-1)/5)),
  campeao=op.campeao&&algum(f,'Campeão Espiritual','Campeão Espiritual (Antigo)');
 if(!paga(f,'Fúria',2+j-desconto(f)+(campeao?3:0)))return;
 (f.tabp=f.tabp||{})['cena|Fúria']=j;
 if(campeao)for(const x of ['Campeão Espiritual','Campeão Espiritual (Antigo)'])if(tem(f,x))f.tabp['cena|'+x]=true;
 derive(f);save();renderFichas()}
function sair(f){for(const k of Object.keys(f.tabp||{}))if(/^cena\|(Fúria|Campeão Espiritual)/.test(k))delete f.tabp[k];derive(f);save();renderFichas()}
function vigor(f){const D=derive(f),q=Math.min(maxPM(D),Math.max(1,+op.vigor||1));if(!paga(f,'Vigor Primal',q))return;
 const r=rolar(q+'d12',1);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+r.tot);absorverAuto(f);log('Vigor Primal',q+'d12 · '+q+' PM',r.det,r.tot);
 const lim=tem(f,'Baluarte Primal (Antigo)')?Math.min(q,D.nivel):tem(f,'Resiliência Primal')&&(f.pod||[]).some(p=>p.n=='Resiliência Primal'&&p.t!='ability')?q:0;
 if(lim)efeito(f,'Resiliência Primal (até seu próximo turno)','res',lim,'brb',1);
 save();renderFichas()}
function aperfeicoada(f,a){if(!ativa(f))return;const ja=(f.ef||[]).some(e=>e.n=='Fúria Aperfeiçoada');
 if(ja||!paga(f,'Fúria Aperfeiçoada',2))return;efeito(f,'Fúria Aperfeiçoada','atr:'+a,2*dobro(f),'brbF');save();renderFichas()}
function tempestade(f){if(!ativa(f))return;const n=tem(f,'Tempestade Furiosa')?'Tempestade Furiosa':'Tempestade Furiosa (Antigo)';
 if(!f.brbTemp){if(!paga(f,n,2))return;f.brbTemp=2+furiaJ(f)-desconto(f)+2}
 const D=derive(f),r=rolar(f.brbTemp+'d8',1);log(n,`Fortitude CD ${10+D.meio+D.atr.sab} reduz à metade · eletricidade`,r.det,r.tot);save();renderFichas()}
function atropelar(f){const r=rolar('1d12',1);log('Investida Imprudente: atropelamento','impacto, se perder o teste de empurrar (e cai)',r.det,r.tot)}
function rustica(f){if(!ativa(f)||f.brbRust||!paga(f,'Fúria Rústica',5))return;f.brbRust=1;log('Fúria Rústica','5 PM','Cura Acelerada 10 e um ataque desarmado adicional ao agredir','ativa');save();renderFichas()}
function curar(f,v,n){const D=derive(f);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+v);absorverAuto(f);log(n,'início do turno','Cura Acelerada',v);save();renderFichas()}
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
 const outros=algum(f,'Totem Espiritual','Totemista Tribal','Investida Imprudente','Absorver Intenções',...Object.keys(SIMPLES),'Vigor Primal','Espiritualista','Tesão Furioso','Tatuagens de Sangue','Carroça sem Trobo','Investida Desgorvenada (Antigo)','Beberrão Selvagem','Fúria Elemental','Sede Sanguinária','Sangue dos Inimigos');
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
   if(fortif(f))L.push(bt('critico',`Recebi um crítico (fortificação ${fortif(f)}%)`));
   const lemb=[['Espírito Inquebrável','não cai inconsciente a 0 PV'],['Ímpeto Furioso','1º turno: ação de movimento extra'],['Ímpeto Furioso (Antigo)','1º turno: mova 6m junto com a Fúria']]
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
 if(tem(f,'Fúria Elemental'))L.push(f.brbElem?`Fúria Elemental: <b>${ELEM[f.brbElem]}</b> `+bt('elem0','Corrigir'):'Fúria Elemental: '+sel('elem',[['','escolha o elemento (definitivo)…'],...Object.entries(ELEM)],'','Elemento da Fúria Elemental'));
 if(tem(f,'Beberrão Selvagem')){const P=preparados(),inv=P.filter(([k])=>doInventario(f,k)),fora=P.filter(([k])=>!doInventario(f,k)),b=bebida(f);
  L.push((b?`<b>${esc(b.n)} na boca: ${b.c} carga(s)</b> `:'')+'Beberrão Selvagem: '+sel('beb',[['','escolha o preparado…'],...inv.map(([k,v])=>[k,nomeAlq(k)+' ('+v[0]+') · no inventário']),...fora.map(([k,v])=>[k,nomeAlq(k)+' ('+v[0]+')'])],op.beb||'','Preparado alquímico')+' '+bt('ingerir','Ingerir'))}
 if(ativa(f)&&algum(f,'Sede Sanguinária','Sangue dos Inimigos','Brado Vitorioso','Impulso Morticida'))L.push(bt('golpe','🩸 Fiz um crítico ou derrubei um inimigo'));
 if(tem(f,'Investida Imprudente'))L.push(bt('imprudente','Investida Imprudente (−5 na Defesa)'));
 if((f.ef||[]).some(e=>e.rod))L.push(bt('turno','Novo turno (encerra efeitos de 1 rodada)'));
 if(brados.length&&tem(f,'Impiedoso'))L.push(ck('impio','Alvos vulneráveis (Impiedoso: CD +2)'));
 if(tem(f,'Totem Espiritual'))L.push('Totem Espiritual: '+sel('totem',[['','escolha o animal…'],...Object.entries(TOTEM).map(([a,m])=>[a,a+' ('+m+')'])],f.brbTotem||'','Animal do Totem Espiritual'));
 if(tem(f,'Totemista Tribal')){const an=animaisPS(f);
  if(!escolhidos(f).length)L.push('Animal totêmico: '+sel('ps',[['','escolha…'],...Object.keys(ESCOLAS).map(a=>[a,a])],f.brbPS||'','Animal do Totemista Tribal'));
  if(an.length)for(const v of vagas(f))L.push(v[1]+': '+sel('mag:'+v[0],[['','escolha a magia…'],...opcoes(f,v).map(m=>[m.n,m.ci+'º '+m.n])],(f.mag||[]).find(m=>m.pex=='Totemista '+v[0])?.n||'',v[1]))}
 return L.map(x=>`<p class="dica">${x}</p>`).join('')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}

document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-brbs]'),f=s&&cur();if(!f)return;const k=s.dataset.brbs;
 if(k=='animal')return animal(f,s.value);
 if(k=='totem')return totem(f,s.value);
 if(k=='elem'){f.brbElem=s.value;derive(f);save();return renderFichas()}
 if(k=='ps'){f.brbPS=s.value;save();return renderFichas()}
 if(k.startsWith('mag:'))return poeMagia(f,s.value,'Totemista '+k.slice(4));
 if(k=='tesao'){f.brbTes=+s.value;save();return renderFichas()}
 op[k]=s.type=='checkbox'?s.checked:s.value});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-brb]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.brb.split(':'),x=r.join(':');
 if(a=='critico')critico(f);else if(a=='golpe')golpe(f);else if(a=='ingerir')ingerir(f,op.beb);else if(a=='elem0'){delete f.brbElem;save();renderFichas()}else if(a=='imprudente')imprudente(f);else if(a=='turno'){novoTurno(f);save();renderFichas()}
 else if(a=='uso')simples(f,x);else if(a=='abs')absorver(f);else if(a=='brado')brado(f,x);else if(a=='entrar')entrar(f);else if(a=='sair'){delete f.brbTemp;sair(f)}else if(a=='vigor')vigor(f);else if(a=='apf')aperfeicoada(f,x);
 else if(a=='tempestade')tempestade(f);else if(a=='atropelar')atropelar(f);else if(a=='rustica')rustica(f);else if(a=='cura10')curar(f,10,'Fúria Rústica');else if(a=='cura5')curar(f,5,'Regeneração Sobrenatural');
 else if(a=='tat+'){const D=derive(f);f.brbTat=Math.min(Math.max(0,D.atr.sab)*(ativa(f)&&tem(f,'Ascenção Tribal')?2:1),num(f.brbTat)+1);save();renderFichas()}
 else if(a=='tat0'){f.brbTat=0;save();renderFichas()}});
document.addEventListener('arton:cena',()=>{try{const f=cur();if(f){delete f.brbTemp;delete f.brbTat;delete f.brbBeb}}catch(e){}});

/* Espírito Inquebrável: em fúria, o token a 0 PV não ganha Inconsciente (até −½ PV máximos) */
const inquebravel=t=>{try{const f=vtFicha(t);return !!f&&ativa(f)&&tem(f,'Espírito Inquebrável')&&+t.pv>-Math.floor(+t.pvm/2)}catch(e){return false}};
return {imprudente,elemNome,bebida,bebeu,sede,ancestral,golpe,curas,alvosBrado,html,turno,novoTurno,semSurpresa,evasaoMagica,briga,nv,ativa,bonus,desconto,conexao,sync,html,brado,entrar,sair,vigor,inquebravel,BRADOS};
})();
