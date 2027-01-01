/* DRUIDA: Forma Selvagem, ativáveis, usos com custo em PM e passivos. Bônus de rolagem: tabela-poderes.js.
   Os bônus numéricos de cada animal não estão no catálogo: o jogador preenche uma vez e a ficha guarda. */
const DRU=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const nv=f=>(f.classes||[]).filter(c=>/^(Druida|Ermit|Polimorfo)/i.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0);
const dado=(n,l)=>{const r=Array.from({length:n},()=>1+Math.floor(Math.random()*l));return {t:r.reduce((a,b)=>a+b,0),s:`${n}d${l} [${r}]`}};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const ligado=(f,k)=>(f.ef||[]).some(e=>e.pex=='dru:'+k&&e.on);
const desliga=(f,k)=>{f.ef=(f.ef||[]).filter(e=>e.pex!='dru:'+k)};
const liga=(f,k,L,cena=true)=>{desliga(f,k);for(const [alvo,v] of L.length?L:[['def',0]])f.ef.push({n:k,alvo,v,on:true,cena,pex:'dru:'+k})};
const cd=f=>{const D=derive(f);return 10+D.meio+D.atr.sab+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0)};
const diz=(n,t,v)=>logRoll(n,t,v==null?'usado':v,'');
const op={escuro:false,extra:0,nd:1,pen:1};
/* Forma Selvagem */
const TIERS={base:['Normal',3],apr:['Aprimorada',6,'Forma Selvagem Aprimorada'],sup:['Superior',10,'Forma Selvagem Superior']};
const ANIMAIS=['Ágil','Feroz','Resistente','Sorrateira','Veloz'];
const CAMPOS=[['atr:for','For'],['atr:des','Des'],['def','Defesa'],['desl','Desl.']];
const ESP={'Forma Aberrante':[2,'conta como 2 poderes da Tormenta a mais',[]],
 'Forma de Cardume':[1,'sustentada; imune a manobras, metade do dano de armas',[]],
 'Forma Elemental':[2,'imune ao elemento, vulnerável ao oposto; armas naturais causam o elemento (+1,5 m)',[]],
 'Forma Esquelética':[2,'morto-vivo; imune a cansaço, metabolismo e veneno',[['rd:corte',5],['rd:frio',5],['rd:perf',5]]],
 'Forma Iluminada':[2,'visão no escuro, luz em 9 m; armas naturais causam luz; crítico ofusca',[['rd:fogo',10],['rd:luz',10]]],
 'Forma Feérica':[2,'ação extra para curas; curas +2 dados (ou +5)',[]],
 'Forma Dracônica':[2,'RD 10 contra o elemento; continua falando',[['atr:car',4]]],
 'Forma Indomável':[2,'ao falhar em efeito duradouro, novo teste com +2 no próximo turno',[]],
 'Forma Vegetal':[2,'RD 5/corte ou fogo (aplique à mão); imune a atordoamento e metamorfose',[]]};
const sel=f=>f.dru||(f.dru={tier:'base',animal:'Ágil',esp:'',elem:'Fogo',inst:false,bonus:{}});
const chave=s=>s.animal+'|'+s.tier;
const custo=f=>{const s=sel(f);return TIERS[s.tier][1]+(ESP[s.esp]?ESP[s.esp][0]:0)+(s.inst&&tem(f,'Metamorfose Instantânea')?2:0)+(s.vigor&&tem(f,'Cheio de Vigor')?2:0)-(tem(f,'Polimorfia Real')?1:0)};
const RDE={'Ácido':'acido','Eletricidade':'eletr','Fogo':'fogo','Frio':'frio'};
function couraca(f){if(!tem(f,'Couraça Selvagem')||(f.inv||[]).some(i=>i.eq&&/armadura|escudo/.test(i.tipo)))return [];
 const n=nv(f);return [['def',Math.max(0,Math.min(+derive(f).atr.sab||0,n))+(n>=7?Math.floor((n-3)/4):0)]]}
function forma(f){const s=sel(f);
 if(ligado(f,'Forma Selvagem')){desliga(f,'Forma Selvagem');desliga(f,'Banquete selvagem');delete s.ativa;return true}
 if(!paga(f,'Forma Selvagem',custo(f)))return false;
 const b={...s.bonus[chave(s)]},E=ESP[s.esp];
 if(tem(f,'Forma Primal')&&s.animal2){const o=s.bonus[s.animal2+'|'+s.tier]||{};for(const [k] of CAMPOS)b[k]=Math.max(+b[k]||0,+o[k]||0)}
 liga(f,'Forma Selvagem',[...CAMPOS.filter(([k])=>+b[k]).map(([k])=>[k,+b[k]]),...(E?E[2]:[]),...(s.esp=='Forma Dracônica'?[['rd:'+RDE[s.elem],10]]:[]),...couraca(f)]);
 if(s.vigor&&tem(f,'Cheio de Vigor'))f.pv.t=Math.max(+f.pv.t||0,+derive(f).atr.sab||0);
 s.ativa={esp:s.esp,elem:s.elem};
 diz('Forma Selvagem',`${s.animal} ${TIERS[s.tier][0].toLowerCase()}${E?` · ${s.esp}${/Elemental|Dracônica/.test(s.esp)?' ('+s.elem+')':''}: ${E[1]}`:''}`);
 if(s.esp=='Forma Aberrante'&&tem(f,'Transformação Repugnante')&&s.repug&&paga(f,'Transformação Repugnante',2)){
  const q=(f.pod||[]).filter(p=>/tormenta/i.test((p.t||'')+' '+(p.s||''))&&p.on!==false).length+2,r=dado(q,6);
  diz('Transformação Repugnante',`${r.s} psíquico · Vontade CD ${cd(f)} reduz à metade`,r.t)}
 return true}
/* ativáveis até o fim da cena: nome: [PM, efeitos, nota] */
const ATIVOS={
 'Força Monstruosa':[f=>Math.min(Math.max(2,op.pen),2*Math.max(0,+derive(f).atr.sab||0)),(f,pm)=>[['atr:for',Math.floor(pm/2)]],()=>'até o fim do turno: desligue depois'],
 'Espírito dos Equinócios':[()=>4,()=>[],()=>'pode rolar de novo qualquer resultado 1'],
 'Auspício D a Meia-Noite':[()=>2,()=>[['cd',op.escuro?2:1]],()=>'CD das habilidades de druida'],
 'Banquete selvagem':[()=>0,()=>[['atr:for',2]],()=>'+5 Intimidação na janela de rolagem'],
 'Proteção Fúngica':[f=>1+Math.min(op.extra,Math.floor((nv(f)-1)/4)),()=>[],f=>`sustentada: atacante adjacente perde ${(f.dru&&f.dru.fungo)||1}d8 PV`]};
function ativar(f,n){const a=ATIVOS[n];
 if(ligado(f,n)){desliga(f,n);return true}
 if(n=='Banquete selvagem'){if(!ligado(f,'Forma Selvagem')){toast('Entre em Forma Selvagem antes');return false}
  f.pv.t=Math.max(+f.pv.t||0,2*nv(f))}
 const pm=a[0](f);if(!paga(f,n,pm))return false;
 if(n=='Proteção Fúngica')sel(f).fungo=pm;
 liga(f,n,a[1](f,pm));diz(n,a[2](f));return true}
/* usos: [PM (número ou função), texto (função), rolagem opcional] */
const USOS={
 'Baforada Elemental':[f=>Math.min(Math.max(1,op.pen),Math.max(0,+derive(f).atr.sab||0)),f=>`cone de 6 m · Reflexos CD ${cd(f)} reduz à metade (exige Forma Dracônica)`,(f,pm)=>dado(pm,6).t],
 'Abundância da Vida':[2,f=>'cura +50% (local florido, 1/rodada)'],
 'Periélio do Amanhecer':[2,f=>'aliados na área são curados pelo dano da magia'],
 'Eixo de Pedras':[0,f=>`guarde magias somando até ${nv(f)+Math.max(0,+derive(f).atr.sab||0)} PM (1/aventura)`],
 'Aspecto do Outono':[1,f=>'inimigos em alcance curto: −2 em resistências até seu próximo turno'],
 'Auspício D a madrugada':[1,f=>`criaturas escolhidas: ${op.escuro?-2:-1} em perícias e CD por 1 rodada`],
 'Força dos Penhascos':[f=>Math.min(Math.max(1,op.pen),Math.max(0,+derive(f).atr.sab||0)),f=>'reduz este dano (no chão ou pedra)',(f,pm)=>10*pm],
 'Erupção Elemental':[2,f=>'próximo ataque natural: cone de 6 m, +2 dados de dano (exige forma elemental)'],
 'Arma Tradicional':[2,f=>'ataque com foice: lance magia de ácido, eletricidade, fogo ou frio como ação livre'],
 'Espírito dos Solstícios':[4,f=>'some aos PM da magia: efeitos variáveis maximizados'],
 'Tranquilidade dos Lagos':[1,f=>'refaça o teste de resistência (1/rodada, com água)'],
 'Liberdade da Pradaria':[1,f=>'alcance da magia +1 passo (ao ar livre)']};
function usar(f,n){const u=USOS[n],pm=typeof u[0]=='function'?u[0](f):u[0];
 if(!pm&&typeof u[0]=='function'){toast('Sem Sabedoria para usar');return false}
 if(!paga(f,n,pm))return false;diz(n,u[1](f),u[2]&&u[2](f,pm));return true}
function ciclo(f){const q=2*Math.max(0,op.nd);f.pm.t=(+f.pm.t||0)+q;diz('Ciclo da Vida','PM temporários (1/cena, duram o dia)','+'+q);return true}
/* passivos: entram e saem junto com o poder */
function passivos(f){if(!f||!Array.isArray(f.ef))return;
 const quer=tem(f,'Aspecto do Inverno'),ha=ligado(f,'Aspecto do Inverno');
 if(quer&&!ha)liga(f,'Aspecto do Inverno',[['rd:frio',5]],false);else if(!quer&&ha)desliga(f,'Aspecto do Inverno');
 const x=tem(f,'Xamã Místico')?nv(f):0,e=f.ef.find(e=>e.pex=='dru:Xamã Místico');
 if(x){if(!e||e.v!=x)liga(f,'Xamã Místico',[['pm',x]],false)}else if(e)desliga(f,'Xamã Místico');
 const y=tem(f,'Cheio de Vigor')?nv(f):0,v=f.ef.find(e=>e.pex=='dru:Cheio de Vigor');
 if(y){if(!v||v.v!=y)liga(f,'Cheio de Vigor',[['pv',y]],false)}else if(v)desliga(f,'Cheio de Vigor');
 const T={'Aquático':'eletr','Ártico':'frio','Colina':'impacto','Deserto':'fogo','Floresta':'corte','Montanha':'perf','Pântano':'acido','Planície':'luz','Subterrâneo':'trevas'};
 const L=tem(f,'Temperado pelo Clima')?Object.keys(T).filter(t=>tem(f,'Terreno associado: '+t)).map(t=>['rd:'+T[t],5]):[],k=L.map(a=>a[0]).join(),
  h=f.ef.filter(e=>e.pex=='dru:Temperado pelo Clima').map(e=>e.alvo).join();
 if(k!=h){if(L.length)liga(f,'Temperado pelo Clima',L,false);else desliga(f,'Temperado pelo Clima')}
 if(f.dru&&f.dru.ativa&&!ligado(f,'Forma Selvagem'))delete f.dru.ativa}
const opt=(v,at,t)=>`<option value="${v}"${v==at?' selected':''}>${t||v}</option>`;
function html(f){if(!nv(f))return '';
 const s=sel(f),b=(n,k,t,on)=>`<button type="button" class="mini${on?' on':''}" data-dru="${k}" data-n="${n}">${on?'✓ ':''}${t}</button>`;
 const num=(k,v,t)=>`<label>${t} <input type="number" style="width:4em" data-drus="${k}" value="${v}"></label>`;
 const ck=(k,v,t)=>`<label><input type="checkbox" data-drus="${k}"${v?' checked':''}> ${t}</label>`;
 let h='';
 if(tem(f,'Forma Selvagem')){const on=ligado(f,'Forma Selvagem'),bn=s.bonus[chave(s)]||{},E=Object.keys(ESP).filter(n=>tem(f,n));
  h+=`<p class="dica">Forma: <select data-drus="animal" aria-label="animal">${ANIMAIS.map(a=>opt(a,s.animal)).join('')}</select> <select data-drus="tier" aria-label="nível da forma">${Object.entries(TIERS).filter(([,t])=>!t[2]||tem(f,t[2])).map(([k,t])=>opt(k,s.tier,t[0])).join('')}</select>
  ${tem(f,'Forma Primal')?`+ <select data-drus="animal2" aria-label="segundo animal">${opt('',s.animal2,'—')}${ANIMAIS.map(a=>opt(a,s.animal2)).join('')}</select>`:''}
  ${E.length?`<select data-drus="esp" aria-label="forma especial">${opt('',s.esp,'sem forma especial')}${E.map(n=>opt(n,s.esp)).join('')}</select>`:''}
  ${/Elemental|Dracônica/.test(s.esp)?`<select data-drus="elem" aria-label="elemento">${['Ácido','Eletricidade','Fogo','Frio'].map(e=>opt(e,s.elem)).join('')}</select>`:''}
  ${tem(f,'Metamorfose Instantânea')?ck('inst',s.inst,'ação livre (+2 PM)'):''} ${tem(f,'Transformação Repugnante')&&s.esp=='Forma Aberrante'?ck('repug',s.repug,'Repugnante (+2 PM)'):''}
  ${tem(f,'Cheio de Vigor')?ck('vigor',s.vigor,'Vigor: PV temp. (+2 PM)'):''}
  ${b('','forma',on?'Voltar ao normal':`Forma Selvagem (${custo(f)} PM)`,on)}<br><small>Bônus desta forma (preencha pelo livro, antes de ativar):</small> ${CAMPOS.map(([k,t])=>num('b:'+k,+bn[k]||0,t)).join(' ')}</p>`}
 const A=Object.keys(ATIVOS).filter(n=>tem(f,n)),U=Object.keys(USOS).filter(n=>tem(f,n));
 if(A.length||U.length||tem(f,'Ciclo da Vida'))h+=`<p class="dica">${A.map(n=>b(n,'ativo',`${n} (${ATIVOS[n][0](f)} PM)`,ligado(f,n))).join(' ')} ${U.map(n=>b(n,'uso',n)).join(' ')}
  ${['Força dos Penhascos','Baforada Elemental','Força Monstruosa'].some(n=>tem(f,n))?num('pen',op.pen,'PM variável'):''} ${tem(f,'Proteção Fúngica')?num('extra',op.extra,'PM extra de esporos'):''}
  ${tem(f,'Ciclo da Vida')?num('nd',op.nd,'ND do cadáver')+' '+b('','ciclo','Ciclo da Vida'):''} ${ck('escuro',op.escuro,'na escuridão')}</p>`;
 return h}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f);
 const n0=PEXT.naturais;PEXT.naturais=f=>{const L=n0(f),a=ligado(f,'Forma Selvagem')&&f.dru&&f.dru.ativa;if(!a)return L;const P={'1d4':'1d6','1d6':'1d8','1d8':'1d10','1d10':'1d12','1d12':'3d6','2d6':'2d8','2d8':'2d10'},pp=tem(f,'Predador Primal');
  return L.map(w=>({...w,tdano:a.esp=='Forma Elemental'?a.elem:a.esp=='Forma Iluminada'?'Luz':w.tdano,dano:pp&&w.nat?P[w.dano]||w.dano:w.dano}))}}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){try{passivos(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};
if(typeof document!='undefined'){
 document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('#v-fichas [data-drus]'),f=i&&cur();if(!f)return;
  const k=i.dataset.drus,v=i.type=='checkbox'?i.checked:i.value,s=sel(f);
  if(k in op)op[k]=i.type=='checkbox'?v:Math.max(0,+v||0);else if(k.startsWith('b:'))(s.bonus[chave(s)]||(s.bonus[chave(s)]={}))[k.slice(2)]=+v||0;else s[k]=v;
  save();renderFichas()});
 document.addEventListener('click',e=>{const x=e.target.closest('#v-fichas [data-dru]'),f=x&&cur();if(!f)return;const {dru,n}=x.dataset;
  if(dru=='forma'?forma(f):dru=='ativo'?ativar(f,n):dru=='uso'?usar(f,n):ciclo(f)){save();renderFichas()}})}
return {nv,html,forma,ativar,usar,ATIVOS,USOS};
})();
