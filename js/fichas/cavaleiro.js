/* CAVALEIRO e Vassalo: passivos, posturas, Paixões, ações, concessões e escolhas. Linhas de rolagem: tabela-poderes.js. */
const CAV=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const soma=(f,re)=>(f.classes||[]).filter(c=>re.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0);
const total=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const nv=f=>soma(f,/^(Cavaleiro|Vassalo)$/)||total(f);
const K=n=>'cena|'+n,ativo=(f,n)=>{const v=(f.tabp||{})[K(n)];return v===true||typeof v=='number'},grau=(f,n)=>+(f.tabp||{})[K(n)]||0;
const dMax=f=>2+Math.max(0,Math.floor((nv(f)-2)/5));
const duelo=f=>ativo(f,'Duelo')?2+grau(f,'Duelo'):0;
const PC='Postura de Combate: ';
const escudo=f=>(f.inv||[]).some(i=>i.eq&&i.tipo=='escudo');
const gov=f=>tem(f,'Caminho do Governante'),sold=f=>tem(f,'Caminho do Soldado');

if(typeof PA!='undefined')Object.assign(PA,{
 'Marquês':f=>sold(f)?{def:2,rd:5}:{},
 'Visconde':f=>sold(f)?{pv:soma(f,/^Vassalo$/)||total(f)}:{},
 'Escudeiro':f=>paArm(f)?{def:1}:{},
 'Escudeiro Aprendiz':f=>f.cavProf&&paPes(f)?{def:2}:{},
 'Duelista Escudado':f=>escudo(f)&&duelo(f)?{rd:duelo(f)}:{},
 'Desprezar os Covardes':f=>f.cavCov?{rd:5}:{},
 [PC+'Muralha Intransponível']:f=>ativo(f,PC+'Muralha Intransponível')&&escudo(f)?{def:1+grau(f,PC+'Muralha Intransponível')}:{},
 [PC+'Torre Inabalável']:(f,a)=>ativo(f,PC+'Torre Inabalável')?{def:a.con}:{},
 'Paixão: Hospitalidade':f=>(f.cavAt||{}).Hospitalidade?{def:dMax(f)}:{}});
/* perícias treinadas pelas habilidades do Vassalo (as de escolha vêm do seletor na ficha) */
const TR={'Escudeiro Aprendiz':['cava'],'Guarda do Castelo':['intu'],'Vigilante de Estradas':['perc']};
const TRE={'Jovem Pajem':[['ades','Adestramento'],['ofic','Ofício (armeiro)']],'Valete':[['dipl','Diplomacia'],['nobr','Nobreza']]};
if(typeof paAplica=='function'){const p0=paAplica;paAplica=function(f){const s=p0.apply(this,arguments);
 for(const n in TR)if(tem(f,n))TR[n].forEach(k=>s.add(k));for(const n in TRE){const k=(f.cavEsc||{})[n];if(k&&tem(f,n))s.add(k)}return s}}

/* ---------- escolhas: poderes, magias e atributos ---------- */
const doGrupo=(...s)=>()=>CATALOGO.pod.filter(p=>p.t=='classe'&&s.includes(p.s));
const magias=max=>()=>CATALOGO.mag.filter(m=>m.t!='arc'&&m.ci<=max);
const SLOTS=[['Cavaleiro do Reino',doGrupo('Cavaleiro')],['Valete',doGrupo('Cavaleiro')],['Guarda do Castelo',doGrupo('Cavaleiro')],['Sargento do Reino',doGrupo('Cavaleiro','Guerreiro')],['Conde',doGrupo('Cavaleiro','Geral')],['Duque',doGrupo('Cavaleiro')],['Conselheiro Real',doGrupo('Cavaleiro')],['Rei',doGrupo('Cavaleiro')],['Cavaleiro Sagrado',doGrupo('Paladino')],['Caminho do Governante',doGrupo('Nobre')],['Caminho do Soldado',doGrupo('Guerreiro')],
 ['Conselheiro Real',magias(4),'mag'],['Imperador',magias(5),'mag']];
const CONC={'Capitão do Reino':['Escudeiro','Golpe Divino'],'Barão':['Título (Cavaleiro)'],'Lorde':['Autoridade Feudal (Cavaleiro)'],'Vigilante de Estradas':['Caminho do Cavaleiro: Montaria']};
const ATRS={'Visconde':f=>gov(f)?['int']:[],'Rei':()=>['car'],'Imperador':f=>[f.cavEsc?.imp1,f.cavEsc?.imp2],'Rei Mercenário':f=>[1,2,3].map(i=>f.cavEsc?.['rm'+i])};
function sync(f){if(!f||!Array.isArray(f.pod))return;
 const quer=new Map();
 for(const n in CONC)if(tem(f,n))CONC[n].forEach(x=>quer.set(n+':'+x,['pod',x]));
 SLOTS.forEach(([n,,t])=>{const k=n+(t?':mag':''),v=(f.cavEsc||{})[k];if(v&&tem(f,n))quer.set(k+':'+v,[t||'pod',v])});
 for(const l of ['pod','mag'])if((f[l]||[]).some(p=>p.cavG&&!quer.has(p.cavG)))f[l]=f[l].filter(p=>!p.cavG||quer.has(p.cavG));
 quer.forEach(([l,n],k)=>{f[l]=f[l]||[];if(f[l].some(p=>p.cavG==k||p.n==n))return;const s=CATALOGO[l].find(p=>p.n==n);if(s)f[l].push({...JSON.parse(JSON.stringify(s)),id:uid(),cavG:k})});
 const ef=[];for(const n in ATRS)if(tem(f,n))ATRS[n](f).filter(Boolean).forEach(a=>ef.push({n,alvo:'atr:'+a,v:1,on:true,pex:'cavp'}));
 const sig=L=>L.map(e=>e.n+e.alvo).join();
 if(sig(ef)!=sig((f.ef||[]).filter(e=>e.pex=='cavp')))f.ef=(f.ef||[]).filter(e=>e.pex!='cavp').concat(ef);
 /* a Muralha só vale com a postura ativa: tira o efeito fixo gerado antes */
 if(window.EFAUTO)delete window.EFAUTO[PC+'Muralha Intransponível'];
 f.pod.forEach(p=>{if(p.n==PC+'Muralha Intransponível'&&p.au&&p.au.every(e=>e.gen))delete p.au})}
const d0=window.derive;window.derive=function(f){try{sync(f)}catch(e){console.warn(e)}return d0.apply(this,arguments)};

/* ---------- ações ---------- */
const log=(a,b,c,d)=>logRoll(a,b,c,d==null?'usado':d);
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const temp=(f,k,q)=>{f[k].t=num(f[k].t)+q};
const efeito=(f,n,alvo,v)=>{f.ef=(f.ef||[]).filter(e=>!(e.n==n&&e.alvo==alvo));f.ef.push({n,alvo,v,on:true,cena:true,pex:'cav',rod:1})};
const op={post:'',x:0,bal:0,par:'combatente'};
const POST=['Aríete Implacável','Armamento Pesado','Castigo de Ferro','Foco de Batalha','Muralha Intransponível','Provocação Petulante','Quebra-Magia','Sequência Blindada','Torre Inabalável'];
const ESCALA={'Aríete Implacável':2,'Armamento Pesado':1,'Muralha Intransponível':2,'Quebra-Magia':1};
function postura(f){const n=op.post;if(!tem(f,PC+n))return toast('Escolha a postura');
 const x=ESCALA[n]?Math.min(3,+op.x||0):0,custo=2+x*(ESCALA[n]||0)-(tem(f,'Mestre das Posturas')?1:0);if(!paga(f,n,custo))return;
 const m=f.tabp||(f.tabp={}),lim=tem(f,'Mestre das Posturas')?2:1,at=POST.filter(p=>p!=n&&ativo(f,PC+p));
 while(at.length>=lim)delete m[K(PC+at.shift())];m[K(PC+n)]=x;log('Postura: '+n,custo+' PM',n=='Provocação Petulante'?`Vontade CD ${cd(f)}`:'ativa até o fim da cena')}
const cd=f=>{const D=derive(f);return 10+D.meio+D.atr.car};
function parceiro(f,n,niv){const s=CATALOGO.par.find(o=>norm(o.n)==norm(op.par+' (tipo de parceiro)'));if(!s)return toast('Tipo não encontrado');
 f.parc=(f.parc||[]).filter(p=>p.cavP!=n);f.parc.push({...JSON.parse(JSON.stringify(s)),id:uid(),niv,nome:n,cavP:n});log(n,'parceiro '+['','iniciante','veterano','mestre'][niv],op.par)}
function paixao(f,n){const P=(f.cavPx=f.cavPx||{}),p=P[n]||(P[n]={t:0,b:0,x:false});if(p.x)return toast('Paixão perdida até o fim da aventura');
 const D=derive(f),mod=D.atr.car+p.b+(tem(f,'Cavaleiro das Paixões')?5:0),d=1+Math.floor(Math.random()*20),tot=d+mod,CD=10+5*p.t;p.t++;
 if(d==20)p.b++;if(d==1)p.b--;const ok=tot>=CD;if(!ok)p.x=true;let txt=ok?'passou':'falhou',q=dMax(f);
 if(ok){if(n=='Amor'||n=='Honra'){const r=rolar((n=='Amor'?2*q+'d4':2*q+'d12'),1),k=n=='Amor'?'pm':'pv';f[k].v=Math.min(D[k+'Max'],num(f[k].v)+r.tot);txt+=` · +${r.tot} ${k.toUpperCase()}`}
  else{(f.cavAt=f.cavAt||{})[n]=1;txt+=` · +${q} ${n=='Lealdade'?'ataque e dano':'Defesa e resistências (aura 6m)'}`}}
 log('Paixão: '+n,`1d20${sgn(mod)} · CD ${CD}`,`d20 ${d} · ${txt}`,tot)}
/* nome do poder → [rótulo do botão, PM, efeito(f)] */
const ACOES={
 'Armadura da Honra':['Armadura da Honra (nova cena)',0,f=>{const q=Math.max(0,nv(f)+derive(f).atr.car);f.pv.t=Math.max(num(f.pv.t),q);log('Armadura da Honra','PV temporários',tem(f,'Honra Compartilhada')?'aliados em alcance curto recebem o mesmo':'','+'+q)}],
 'Estandarte':['Estandarte (nova cena)',0,f=>{const q=Math.max(1,derive(f).atr.car);temp(f,'pm',q);log('Estandarte','PM temporários','você e aliados que o vejam','+'+q)}],
 'Escudeiro':['Ajuda do escudeiro',1,f=>log('Escudeiro','1 PM','ação de movimento: levantar, sacar ou trazer a montaria')],
 'Presença de Muralha':['Presença de Muralha',1,f=>log('Presença de Muralha','1 PM · sustentada',`aura 9m · Vontade CD ${cd(f)} ou metade do deslocamento`)],
 'Bravura Final':['Bravura Final',3,f=>log('Bravura Final','3 PM · sustentada','continua consciente e de pé')],
 'Arquiduque':['Anular dano (1/rodada)',5,f=>log('Arquiduque','5 PM','dano reduzido a 0')],
 'Autoridade Feudal (Cavaleiro)':['Autoridade Feudal (1 hora)',2,f=>parceiro(f,'Povo conclamado',Math.min(3,(tem(f,'Lorde')?2:1)+(tem(f,'Duque')?1:0)))],
 'Título (Cavaleiro)':['Título: receber impostos',0,f=>{const q=20*nv(f);f.din.to=num(f.din.to)+q;log('Título','início da aventura','em vez do parceiro','+'+q+' TO')}],
 'Postura de Combate: Foco de Batalha':['Fui atacado (Foco de Batalha)',0,f=>{if(!ativo(f,PC+'Foco de Batalha'))return toast('Assuma a postura');const m=f.tabp,k=K('cavFoco');if(num(m[k])>=total(f))return toast('Limite da cena');m[k]=num(m[k])+1;temp(f,'pm',1)}],
 'Código de Honra':['Violei o código',0,f=>{f.pm.v=0;f.pm.t=0;log('Código de Honra','perde todos os PM','')}],
 'Suserano':['Perdi meu suserano',0,f=>{f.pm.v=0;f.pm.t=0;log('Suserano','perde todos os PM','')}]};
const bt=(a,r)=>`<button type="button" class="mini" data-cav="${esc(a)}">${esc(r)}</button>`;
const sel=(k,L,v)=>`<select data-cavs="${esc(k)}" aria-label="${esc(k)}">${L.map(([x,t])=>`<option value="${esc(x)}"${String(x)==String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
const ATR3=(f)=>(gov(f)?[['int','Int'],['sab','Sab'],['car','Car']]:[['for','For'],['des','Des'],['con','Con']]);
function html(f){if(!f||!Array.isArray(f.pod))return '';const L=[],E=f.cavEsc||{},B=[];
 const P=POST.filter(n=>tem(f,PC+n));
 if(P.length){if(!P.includes(op.post))op.post=P[0];L.push('Postura: '+sel('post',P.map(n=>[n,n]),op.post)+sel('x',[0,1,2,3].map(i=>[i,'aumento +'+i]),op.x)+bt('postura','Assumir')+' '+P.filter(n=>ativo(f,PC+n)).map(n=>bt('sair:'+n,'Encerrar '+n)).join(' '))}
 if(tem(f,'Baluarte')){const m=1+Math.max(0,Math.floor((nv(f)-1)/4)),O=[];for(let k=1;k<=m;k++){O.push([k+':0',`${k} PM: +${2*k}`]);if(nv(f)>=7)O.push([k+':2',`${k+2} PM: +${2*k} (adjacentes)`]);if(nv(f)>=15)O.push([k+':5',`${k+5} PM: +${2*k} (alcance curto)`])}
  if(!O.some(o=>o[0]==op.bal))op.bal=O[0][0];L.push(sel('bal',O,op.bal)+bt('baluarte','Baluarte'))}
 const px=['Amor','Honra','Hospitalidade','Lealdade'].filter(n=>tem(f,'Paixão: '+n));
 if(px.length)L.push(px.map(n=>bt('px:'+n,'Evocar '+n)).join(' ')+' '+bt('vit','Vitória significativa')+bt('falha','Falha significativa')+bt('avent','Nova aventura')+sel('pxalvo',px.map(n=>[n,n+' ('+sgn((f.cavPx||{})[n]?.b||0)+')']),op.pxalvo));
 for(const n in ACOES)if(tem(f,n))B.push(bt('a:'+n,ACOES[n][0]+(ACOES[n][1]?` (${ACOES[n][1]} PM)`:'')));
 if(tem(f,'Desprezar os Covardes'))B.push(bt('cov',(f.cavCov?'✓ ':'')+'Caído, desprevenido ou flanqueado'));
 if(tem(f,'Escudeiro Aprendiz'))B.push(bt('prof',(f.cavProf?'✓ ':'')+'Já tinha armadura pesada'));
 if((f.ef||[]).some(e=>e.pex=='cav'))B.push(bt('turno','Novo turno'));
 B.push(bt('cena','Fim da cena'));
 if(tem(f,'Autoridade Feudal (Cavaleiro)')||tem(f,'Título (Cavaleiro)'))L.push('Tipo de parceiro: '+sel('par',['ajudante','assassino','atirador','combatente','destruidor','fortão','guardião','perseguidor','vigilante'].map(t=>[t,t]),op.par)+(tem(f,'Título (Cavaleiro)')?bt('corte','Membro da corte (veterano)'):''));
 for(const n in TRE)if(tem(f,n))L.push(n+': '+sel('e:'+n,[['','perícia…'],...TRE[n]],E[n]));
 SLOTS.forEach(([n,lista,t])=>{if(!tem(f,n))return;const k=n+(t?':mag':'');L.push(`${n}: `+sel('e:'+k,[['',t?'magia…':'poder…'],...[...new Set(lista().map(p=>p.n))].sort((a,b)=>a.localeCompare(b,'pt')).map(x=>[x,x])],E[k]))});
 const at=(k,o)=>sel('e:'+k,[['','atributo…'],...o],E[k]);
 if(tem(f,'Imperador'))L.push('Imperador: '+['imp1','imp2'].map(k=>at(k,ATR.map(a=>[a[0],a[1]]))).join(''));
 if(tem(f,'Rei Mercenário'))L.push('Rei Mercenário: '+[1,2,3].map(i=>at('rm'+i,ATR3(f))).join(''));
 return L.concat(B.length>1||L.length?[B.join(' ')]:[]).map(x=>`<p class="dica">${x}</p>`).join('')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+(soma(f,/^(Cavaleiro|Vassalo)$/)?html(f):'')}
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-cavs]'),f=s&&cur();if(!f)return;const k=s.dataset.cavs;
 if(k.startsWith('e:')){(f.cavEsc=f.cavEsc||{})[k.slice(2)]=s.value;save();renderFichas()}else op[k]=s.value});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-cav]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.cav.split(':'),x=r.join(':'),m=f.tabp||(f.tabp={});
 const px=()=>{const P=f.cavPx=f.cavPx||{};return P[op.pxalvo||Object.keys(P)[0]]};
 if(a=='postura')postura(f);else if(a=='sair')delete m[K(PC+x)];
 else if(a=='baluarte'){const [k,ex]=String(op.bal).split(':').map(Number);if(paga(f,'Baluarte',k+ex)){efeito(f,'Baluarte','def',2*k);['fort','refl','vont'].forEach(s=>efeito(f,'Baluarte','sk:'+s,2*k));log('Baluarte',(k+ex)+' PM',`+${2*k} Defesa e resistências`)}}
 else if(a=='px')paixao(f,x);else if(a=='vit'||a=='falha'){const p=px();if(p)p.b+=a=='vit'?1:-1}
 else if(a=='avent'){Object.values(f.cavPx||{}).forEach(p=>{p.t=0;p.x=false});f.cavAt={}}
 else if(a=='a'){const u=ACOES[x];if(paga(f,x,u[1]))u[2](f)}
 else if(a=='cov')f.cavCov=!f.cavCov;else if(a=='prof')f.cavProf=!f.cavProf;else if(a=='corte')parceiro(f,'Membro da corte',2);
 else if(a=='turno')BRB.novoTurno(f);
 else if(a=='cena'){f.cavAt={};f.cavCov=false;f.ef=(f.ef||[]).filter(e=>e.pex!='cav');['Duelo','cavFoco',...POST.map(p=>PC+p)].forEach(n=>delete m[K(n)])}
 save();renderFichas()});
return {nv,dMax,ativo,duelo,html};
})();
