/* Poderes de paladino e concedidos que precisavam de código próprio: ativáveis (botão), RD por tipo,
   Mordida de Víbora e magias concedidas. Curas e danos ficam em poder-dano.js. */
const PEXT=(()=>{
const tem=(f,n)=>podAuto(f,n);
/* ativáveis: ef = efeitos ligados até o fim da cena (ou até desligar) */
const ATIVOS={
 'Percepção Temporal':{pm:3,ef:(f,D)=>{const v=Math.max(0,Math.min(D.atr.sab,D.nivel));return [['atk',v],['def',v],['sk:refl',v]]}},
 'Barreira de Coral':{pm:3,ef:()=>[['def',5]],nota:(f,D)=>`quem acertar você corpo a corpo sofre ${1+(D.nivel>=17?3:D.nivel>=11?2:D.nivel>=5?1:0)}d6${D.atr.con>=0?'+':''}${D.atr.con} de perfuração`},
 'Despertar do Gigante':{pm:3,ef:()=>[['atr:for',1]],nota:()=>'conta como uma categoria maior em manobras'},
 'Músculos Divinos':{pm:1,ef:()=>[['atr:for',2]],nota:()=>'dura 1 rodada: desligue no fim'},
 'Poder Oculto':{pm:2,repete:true,ef:()=>{const d=dR(6);return [['atr:'+(d<3?'for':d<5?'des':'con'),2]]}},
 'Toque de Não Vida':{pm:2,pvt:'2d12'}};
/* 2ª leva: efeitos ligáveis */
Object.assign(ATIVOS,{
 'Escudo Sagrado':{pm:1,ef:(f,D)=>[['rd',Math.max(0,D.atr.car)]],nota:()=>'com escudo, sustentado: desligue ao parar'},
 'Julgamento Divino: Proteção':{pm:2,pvt:'10',ef:()=>[['def',2]],nota:()=>'se o alvo for um aliado, desligue e anote nele'},
 'Espírito Animal':{pm:2,pvt:'10',ef:()=>[['def',0]],nota:()=>'arma natural em Ataques; não pode ser flanqueado'}});
/* PM temporários: gratuitos, com limite por cena */
const GANHOS={'Sede de Batalha':{por:1,lim:D=>D.nivel,rot:'início do turno'},'Virtude Paladinesca: Humildade':{por:D=>D.atr.car,lim:D=>D.atr.car,rot:'rezar, 1ª rodada'}};
/* usos: cobram o PM e publicam o lembrete do efeito no histórico/chat. cd = resistência com CD de Carisma */
const USOS={
 'Julgamento Divino: Arrependimento':[2,'alvo marcado: ao acertar você ou aliado, falha = atordoado no próximo turno','Vontade'],
 'Julgamento Divino: Desafio':[2,'alvo marcado: −1 cumulativo em ataques contra aliados (limite Car)'],
 'Julgamento Divino: Justiça':[2,'alvo marcado: ao causar dano, falha = sofre metade como dano de luz','Vontade'],
 'Julgamento Divino: Libertação':[5,'cancela uma condição negativa de uma criatura em alcance curto'],
 'Julgamento Divino: Zelo':[1,'deslocamento dobrado ao se mover na direção do alvo, até o fim da cena'],
 'Aura de Medo':[2,'aura de 9m: inimigos que entrarem ficam abalados se falharem','Vontade'],
 'Aura de Paz':[2,'aura de 9m: ação hostil contra você é perdida se falhar','Vontade'],
 'Aura Bélica':[2,'aura de 9m: quem falhar deve fazer uma ação hostil (+5 para código de não violência)','Vontade'],
 'Remorso do Belicista':[1,'quem causou dano sofre −2 cumulativo em ataque e dano até o fim da cena'],
 'Reparar Injustiça':[2,'o oponente repete o ataque e fica com o pior resultado'],
 'Golpe Tempestuoso':[2,'alvo empurrado 3m e desprevenido por 1 rodada'],
 'Casco de Tartaruga':[2,'RD 20 contra este dano'],
 'Liberdade Divina':[2,'imune a efeitos de movimento por 1 rodada'],
 'Passo Sombrio':[2,'teleporte em alcance curto (−1 PM na escuridão)'],
 'Proteger os Fracos':[2,'um aliado: +2 na Defesa e resistências até o fim da cena'],
 'Resplendor Divino':[2,'aura de luz solar de 9m até o fim da cena'],
 'Sombras Venenosas':[1,'arma envenenada: 1d12 PV no próximo acerto'],
 'Presas Venenosas':[1,'arma envenenada: 1d12 PV no próximo acerto']};
function ganhar(f,n){const g=GANHOS[n];if(!g||!tem(f,n))return;const D=derive(f),m=f.tabp||(f.tabp={}),k='cena|'+n,ja=num(m[k]),
  q=Math.min(typeof g.por=='function'?g.por(D):g.por,g.lim(D)-ja);
 if(q<=0)return toast('Limite da cena atingido');
 m[k]=ja+q;f.pm.t=num(f.pm.t)+q;logRoll(n,'PM temporários',g.rot,'+'+q);save();renderFichas()}
/* Poder Sem Limites: CD de habilidades (não magias) +patamar */
const cdExtra=(f,D)=>tem(f,'Poder Sem Limites')?(D.nivel>=17?3:D.nivel>=11?2:D.nivel>=5?1:0):0;
function avisar(f,n){const u=USOS[n];if(!u||!tem(f,n))return;
 /* Sentença Dobrada: o próximo julgamento leva +1 PM (o segundo julgamento na mesma ação) */
 const dobra=/^Julgamento/.test(n)&&f.sentDobra&&tem(f,'Sentença Dobrada'),pm=(n=='Julgamento Divino: Libertação'&&tem(f,'Virtude Paladinesca: Caridade')?u[0]-1:u[0])+(dobra?1:0);
 if(mcCusto(f,{n,cpm:pm})===false)return;if(dobra)delete f.sentDobra;
 const D=derive(f);logRoll(n,pm+' PM'+(u[2]?` · ${u[2]} CD ${10+D.meio+D.atr.car+cdExtra(f,D)}`:''),u[1],'usado');save();renderFichas()}
/* Espírito Animal: PM extra (+5 PV temp cada, custo total até Sab), tipo de dano e ataque extra */
const espOp={extra:0,tipo:'Corte'};
function espirito(f){const D=derive(f),max=Math.max(0,D.atr.sab-2),on=(f.ef||[]).some(e=>e.pex=='Espírito Animal'&&e.on);
 if(on)return `<button type="button" class="mini" data-pexa>Ataque extra do espírito (1 PM)</button>`;
 return `<select data-pexs="extra" aria-label="PM extra do Espírito Animal">${Array.from({length:max+1},(_,i)=>`<option value="${i}" ${espOp.extra==i?'selected':''}>+${i} PM (+${5*i} PV temp.)</option>`).join('')}</select> <select data-pexs="tipo" aria-label="Tipo de dano do espírito">${['Corte','Impacto','Perfuração'].map(t=>`<option ${espOp.tipo==t?'selected':''}>${t}</option>`).join('')}</select>`}
/* Arma Juramentada (melhoria) e Sacramentada (encanto): aplicadas na arma sem mexer no preço */
const DIVINAS={'Arma Juramentada':{k:'jur',lista:it=>melLista(it).filter(m=>m.n!='Material Especial').map(m=>m.n),tem:it=>(it.mel||[]).map(m=>m.n),aplica:(it,L)=>melAplicar(it,L.map(n=>(it.mel||[]).find(m=>m.n==n)||{n}))},
 'Arma Sacramentada':{k:'sac',lista:it=>encLista(it).map(m=>m.n),tem:it=>it.enc||[],aplica:(it,L)=>encAplicar(it,L)}};
function semPreco(it,fn){const v=['p','pb','pm','pe'].map(k=>[k,k in it,it[k]]);fn();for(const [k,t,x] of v){if(t)it[k]=x;else delete it[k]}}
function tirarDivina(f,n){const d=DIVINAS[n];for(const it of f.inv||[]){const x=it[d.k];if(!x)continue;semPreco(it,()=>d.aplica(it,d.tem(it).filter(y=>y!=x)));delete it[d.k]}}
function porDivina(f,n,id,qual){const d=DIVINAS[n],it=(f.inv||[]).find(i=>i.id==id&&i.tipo=='arma');if(!d||!it||!qual||!tem(f,n))return false;
 tirarDivina(f,n);if(d.tem(it).includes(qual))return false;
 semPreco(it,()=>d.aplica(it,[...d.tem(it),qual]));it[d.k]=qual;return true}
function divinasHTML(f){return Object.entries(DIVINAS).filter(([n])=>tem(f,n)).map(([n,d])=>{
 const armas=(f.inv||[]).filter(i=>i.tipo=='arma'&&i.eq),com=(f.inv||[]).find(i=>i[d.k]);
 if(com)return `<p class="dica">${esc(n)}: <b>${esc(com[d.k])}</b> em ${esc(com.n)} <button type="button" class="mini" data-pexdx="${esc(n)}">remover</button></p>`;
 if(!armas.length)return `<p class="dica">${esc(n)}: equipe a arma preferida para escolher.</p>`;
 return `<p class="dica">${esc(n)}: <select data-pexd="${esc(n)}" aria-label="${esc(n)}"><option value="">escolha arma e efeito…</option>${armas.map(it=>d.lista(it).map(q=>`<option value="${esc(it.id+'|'+q)}">${esc(it.n+' · '+q)}</option>`).join('')).join('')}</select></p>`}).join('')}
const ligados=(f,n)=>(f.ef||[]).filter(e=>e.pex==n&&e.on);
function usar(f,n){const a=ATIVOS[n];if(!a||!tem(f,n))return;
 if(ligados(f,n).length&&!a.repete){f.ef=f.ef.filter(e=>e.pex!=n)}
 else{const esx=n=='Espírito Animal'?espOp.extra:0;
  if(mcCusto(f,{n,cpm:a.pm+esx})===false)return;
  if(a.pvt){const r=rolar(esx?String(+a.pvt+5*esx):a.pvt,1);f.pv.t=Math.max(num(f.pv.t),r.tot);logRoll(n+': PV temporários',a.pvt,r.det,r.tot)}
  if(a.ef){const D=derive(f);f.ef=(f.ef||[]).filter(e=>e.pex!=n||e.on);
   for(const [alvo,v] of a.ef(f,D))if(!f.ef.some(e=>e.pex==n&&e.alvo==alvo))f.ef.push({n,alvo,v,on:true,cena:true,pex:n})}}
 save();renderFichas()}
function html(f){
 const L=Object.keys(ATIVOS).filter(n=>tem(f,n)),G=Object.keys(GANHOS).filter(n=>tem(f,n)),U=Object.keys(USOS).filter(n=>tem(f,n));const dv=divinasHTML(f),dob=tem(f,'Sentença Dobrada');if(!L.length&&!G.length&&!U.length&&!dv&&!dob)return '';
 const D=derive(f);
 return `<p class="dica">${L.map(n=>{const a=ATIVOS[n],on=ligados(f,n),oculto=on.map(e=>e.alvo.slice(4).toUpperCase()+' +'+e.v).join(', ');
  return `<button type="button" class="mini${on.length?' on':''}" data-pex="${esc(n)}">${on.length&&!a.repete?'✓ ':''}${esc(n)} (${a.pm} PM)</button>${a.repete&&oculto?' '+oculto:''}${on.length&&a.nota?' <small>'+esc(a.nota(f,D))+'</small>':''}`}).join(' ')} ${G.map(n=>`<button type="button" class="mini" data-pexg="${esc(n)}">+PM temp.: ${esc(n)}</button>`).join(' ')} ${U.map(n=>`<button type="button" class="mini" data-pexu="${esc(n)}">${esc(n)} (${USOS[n][0]} PM)</button>`).join(' ')} ${tem(f,'Espírito Animal')?espirito(f):''} ${dob?`<button type="button" class="mini${f.sentDobra?' on':''}" data-pexs2>Sentença Dobrada: 2º julgamento (+1 PM)</button>`:''}</p>${dv}`}
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-pexs],#v-fichas [data-pexd]'),f=s&&cur();if(!f)return;
 if(s.dataset.pexs=='extra')espOp.extra=+s.value;else if(s.dataset.pexs=='tipo')f.espTipo=espOp.tipo=s.value;
 else{const [id,...q]=s.value.split('|');porDivina(f,s.dataset.pexd,id,q.join('|'))}
 save();renderFichas()});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-pexa],#v-fichas [data-pexs2],#v-fichas [data-pexdx]'),f=b&&cur();if(!f)return;
 if(b.dataset.pexdx){tirarDivina(f,b.dataset.pexdx)}
 else if('pexs2' in b.dataset){if(f.sentDobra)delete f.sentDobra;else f.sentDobra=1}
 else{if(mcCusto(f,{n:'Ataque extra do espírito',cpm:1})===false)return;save();renderFichas();return rmAtacar(f,derive(f),'pexvib')}
 save();renderFichas()});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-pex],#v-fichas [data-pexg],#v-fichas [data-pexu]'),f=b&&cur();if(!f)return;const d=b.dataset;
 if(d.pex)usar(f,d.pex);else if(d.pexg)ganhar(f,d.pexg);else avisar(f,d.pexu)});
/* arma natural concedida por poder (não é gravada na ficha) */
const naturais=f=>{const base=f.natural||[],L=ligados(f,'Espírito Animal').length&&tem(f,'Espírito Animal')?[...base,{id:'pexvib',n:'Garra espiritual',dano:'1d6',tdano:'Corte',critA:20,critM:2,atq:'luta',datr:'for',alc:'—',nat:true}]:base;
 if(L!==base)L[L.length-1].tdano=espOp.tipo=f.espTipo||'Corte';return tem(f,'Mordida de Víbora')&&!L.some(w=>/mordida/i.test(w.n))?[...L,{id:'pexvib2',n:'Mordida',dano:'1d6',tdano:'Perfuração',critA:20,critM:2,atq:'luta',datr:'for',alc:'—',nat:true}]:L};
/* magias que o poder ensina: entram uma vez; saem se o poder sair. Se a pessoa apagar a magia, ela não volta. */
function magias(f){
 if(!f||!Array.isArray(f.pod)||!Array.isArray(f.mag)||!(f.aj&&f.aj.efauto===true))return;
 const feito=f.pexmag||(f.pexmag={}),cat=CATALOGO.mag||[];
 for(const p of f.pod){
  if(p.on===false||feito[p.n]||!(p.t=='concedido'||p.s=='Paladino'||p.s=='Bucaneiro'||p.s=='Caçador'))continue;
  const m=String(p.d||'').match(/(?:aprende e pode lançar|Você pode lançar) (?:a magia )?/);if(!m)continue;
  const resto=norm(p.d.slice(m.index+m[0].length));
  const s=cat.filter(x=>resto.startsWith(norm(x.n))).sort((a,b)=>b.n.length-a.n.length)[0];if(!s)continue;
  feito[p.n]=1;
  if(!f.mag.some(x=>x.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex:p.n})}
 for(const n of Object.keys(feito))if(!f.pod.some(p=>p.n==n)){delete feito[n];f.mag=f.mag.filter(x=>x.pex!=n)}}
/* parceiros que o poder dá: entram uma vez e saem com o poder */
const PARC={'Companheiro Celeste':'Luminar','Companheiro Silvestre':'perseguidor (tipo de parceiro)','Égide dos Mares':'guardião (tipo de parceiro)'};
function parceiros(f){
 if(!f||!Array.isArray(f.pod)||!Array.isArray(f.parc)||!(f.aj&&f.aj.efauto===true))return;
 const feito=f.pexpar||(f.pexpar={});
 for(const [n,alvo] of Object.entries(PARC)){
  if(tem(f,n)&&!feito[n]){feito[n]=1;const src=(CATALOGO.par||[]).find(x=>norm(x.n)==norm(alvo))||{n:alvo.split(' (')[0]};
   f.parc.push({...JSON.parse(JSON.stringify(src)),id:uid(),nome:'',niv:1,notas:'Concedido por '+n,pex:n})}
  else if(feito[n]&&!f.pod.some(p=>p.n==n)){delete feito[n];f.parc=f.parc.filter(x=>x.pex!=n)}}}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){try{magias(f);parceiros(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
/* efeitos no alvo: aparecem na mini-ficha do VTT para arrastar até o token de quem falhou / do aliado */
if(window.EMG){const E=EMG.E,novo=(de,rot,x)=>E[de+' · '+rot]={de,neg:1,...x};
 novo('Julgamento Divino: Arrependimento','falhou',{c:['atordoado:1']});
 novo('Julgamento Divino: Proteção','aliado',{neg:0,def:2,pvt:10});
 novo('Aura de Medo','falhou',{c:['abalado']});
 novo('Golpe Tempestuoso','atingido',{c:['desprevenido:1']});
 novo('Remorso do Belicista','atingido (−2)',{m:[['atq dano',-2]]});
 novo('Proteger os Fracos','aliado',{neg:0,def:2,m:[['fort refl vont',2]]})}
/* imunidades: a condição não é aplicada pelos efeitos automáticos */
const IMUNE={'Coragem Total':['abalado','apavorado'],'Dom da Esperança':['alquebrado','esmorecido','frustrado']};
const imune=(t,id)=>{let f=null;try{f=vtFicha(t)}catch(e){}return !!f&&Object.entries(IMUNE).some(([n,L])=>L.includes(id)&&tem(f,n))};
return {cdExtra,imune,porDivina,tirarDivina,usar,ganhar,avisar,html,naturais,ATIVOS,GANHOS,USOS};
})();
