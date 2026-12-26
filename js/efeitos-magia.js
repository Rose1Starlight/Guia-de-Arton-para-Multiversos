/* Efeitos de magia: chip no chat → arrastar (ou clicar) no token. Fica em t.emg até remover ou acabar a cena. */
window.EMG=(()=>{
const CAR='ades atua dipl enga inti joga',RES='fort refl vont',PER='acro ades atle atua cava conh cura dipl enga fort furt guer inic inti intu inve joga ladi mist nobr perc pilo refl reli sobr vont luta pont';
/* m: [alvos, valor, condição] (vai para a tabela) · c: condições do token · def: bônus na Defesa · cor */
const E={'Bênção':{m:[['atq dano',1]]},'Perdição':{m:[['atq dano',-1]],neg:1},
'Oração':{m:[[PER+' dano',2]]},'Oração (inimigo)':{m:[[PER+' dano',-2]],neg:1,de:'Oração'},
'Arma Mágica':{m:[['atq dano',1]]},'Arma de Jade':{m:[['atq dano',1]]},'Arsenal de Allihanna':{m:[['atq dano',1,'com a arma invocada']]},
'Heroísmo':{m:[['atq dano',4,'contra o inimigo de maior ND']]},'Piscar':{m:[['atq',2]]},'Percepção Rubra':{m:[['atq refl',1]],def:1},
'Punho de Mitral':{m:[['atq ame',1,'ataque desarmado']]},'Euforia de Valkaria':{m:[['atq',1,'lutando em desvantagem']]},
'Armamento da Natureza':{m:[['passo',1]]},'Controlar Madeira':{m:[['passo',1,'arma de madeira']]},'Controlar Fogo':{m:[['dano','1d6','arma afetada (fogo)']]},
'Proteção Divina':{m:[[RES,2]]},'Proteção Contra Magia':{m:[[RES,5,'contra magia']]},'Dispersar as Trevas':{m:[[RES,4]]},
'Máquina de Combate':{m:[['atle luta',5]]},'Primor Atlético':{m:[['atle',10]]},'Voz da Razão':{m:[['conh dipl inti',5]]},
'Paixão de Marah':{m:[['ades atua dipl enga joga',2]]},'Toque de Megalokk':{m:[['inti',5],['ades atua dipl enga joga',-5]]},
'Invisibilidade':{m:[['furt',10,'contra ouvir']],c:['x:Invisível']},
'Aviso':{m:[['inic perc',5,'próximo teste']]},'Futuro Melhor':{m:[[PER+' atq',2,'um teste já rolado']]},
'Escapatória de Hyninn':{m:[['ladi',5,'desarmar armadilha'],['refl',5,'um teste']]},'Alterar Destino':{m:[[RES,10,'rolando de novo']]},
'Posse de Arsenal':{m:[['luta',5,'contra desarmar ou quebrar'],['perc',5,'contra punga']]},
'Manto do Cruzado':{m:[['dano','2d8','Manto de Luz, corpo a corpo',w=>w.sk!='pont']]},
'Missão Divina':{m:[[PER+' atq dano',-2,'não cumpriu a tarefa']],neg:1,soToken:1},'Réquiem':{m:[[PER+' atq',-5,'por vez que repetiu as ações']],neg:1,soToken:1},
'Círculo da Justiça':{m:[['acro enga furt ladi',-10,'na área (passou: −5)']],neg:1,soToken:1},
'Infortúnio de Sszzaas':{m:[[RES,-2,'só na resistência originalmente mais baixa']],neg:1,soToken:1},'Perturbação Sombria':{m:[['perc',-5,'na área']],neg:1,soToken:1}};
/* condições: [magia, rótulo, lista] · “:1” = 1 rodada, “:d4” = 1d4 rodadas, sem sufixo = até remover */
[['Amedrontar','falhou','apavorado:1'],['Amedrontar','passou / depois','abalado:d4'],['Imobilizar','falhou','paralisado'],['Imobilizar','passou','lento'],
['Raio Polar','falhou','paralisado'],['Raio Polar','passou','lento:1'],['Raio do Enfraquecimento','falhou','fatigado'],['Raio do Enfraquecimento','passou','vulneravel'],
['Sono','falhou','inconsciente caido'],['Sono','falhou em combate','exausto:1'],['Sono','passou','fatigado:d4'],
['Desespero Esmagador','falhou','fraco frustrado'],['Desespero Esmagador','passou','fraco:1 frustrado:1'],['Bofetada de Nimb','falhou','desprevenido:1 vulneravel:1'],['Bofetada de Nimb','passou','vulneravel:1'],
['Controlar a Gravidade','falhou','fatigado caido'],['Controlar a Gravidade','passou','fatigado'],['Roubar a Alma','falhou','inconsciente caido'],['Roubar a Alma','passou','abalado:1'],
['Palavra Primordial','atordoar','atordoado:d4'],['Palavra Primordial','passou','desprevenido:d4'],['Rogar Maldição','debilidade','esmorecido'],['Rogar Maldição','fraqueza','debilitado lento'],
['Banimento','passou','enjoado:d4'],['Teia','falhou','enredado'],['Controlar Plantas','falhou','enredado'],['Amarras Etéreas','preso','agarrado'],['Tentáculos de Trevas','preso','agarrado'],['Controlar Terra','preso','agarrado'],
['Enfeitiçar','falhou','enfeitiçado'],['Hipnotismo','falhou','fascinado'],['Sussurros Insanos','falhou','confuso'],['Adaga Mental','falhou','atordoado:1'],['Despedaçar','falhou','atordoado:1'],
['Leque Cromático','falhou','atordoado:1 ofuscado'],['Comando','pare','pasmo:1'],['Fúria dos Antepassados','falhou','pasmo:1'],['Distração Fugaz','falhou','desprevenido:1'],
['Flecha de Luz','atingido','ofuscado:1'],['Raio Solar','falhou','ofuscado'],['Ferver Sangue','falhou','enjoado:1'],['Talho Invisível de Edauros','falhou','sangrando'],
['Erupção Glacial','falhou','caido'],['Sopro das Uivantes','falhou','caido'],['Buraco Negro','falhou','caido'],['Chuva de Meteoros','falhou','caido agarrado'],
['cólera de azgher','falhou','cego:d4 chamas'],['Crânio Voador de Vladislav','atingido','abalado'],['Silêncio','na área','surdo'],['Anular a Luz','inimigo','enjoado:d4'],['Dispersar as Trevas','inimigo','cego:d4']
].forEach(([de,rot,c])=>E[de+' · '+rot]={de,neg:1,c:c.split(' ')});
[['Aura Divina','devoto do mesmo deus',[],{m:[[RES,10]],def:10,neg:0}],['Aura Divina','outro aliado',[],{m:[[RES,5]],def:5,neg:0}],
['Aura Divina','inimigo: esmorecido',['esmorecido']],['Aura Divina','inimigo: debilitado',['debilitado']],['Aura Divina','inimigo: lento',['lento']],
['Barragem elemental de Vectorius','ácido',['vulneravel']],['Barragem elemental de Vectorius','eletricidade',['atordoado:1']],['Barragem elemental de Vectorius','fogo',['chamas']],['Barragem elemental de Vectorius','frio',['lento']],
['Explosão Caleidoscópica','ND até 4, falhou',['inconsciente']],['Explosão Caleidoscópica','ND até 4, passou · ou ND 5–9, falhou',['atordoado:d4','enjoado']],['Explosão Caleidoscópica','ND 5–9, passou · ou ND 10+, falhou',['atordoado:1','enjoado:d4']],['Explosão Caleidoscópica','ND 10+, passou',['desprevenido:1','enjoado:1']]
].forEach(([de,rot,c,x])=>E[de+' · '+rot]={de,neg:1,c,...x});
/* aprimoramentos: v = {número do aprimoramento (ordem na magia): vezes} → efeito já aumentado */
const AP={'Bênção':v=>({m:[['atq dano',1+(v[2]||0)]]}),'Perdição':v=>({m:[['atq dano',-1-(v[1]||0)]]}),
'Oração':v=>({m:[[PER+' dano',2+(v[1]||0)]]}),'Oração (inimigo)':v=>({m:[[PER+' dano',-2-(v[2]||0)]]}),
'Arma Mágica':v=>({m:[['atq dano',1+(v[1]||0)],...(v[2]?[['dano',v[3]?'2d6':'1d6','energia escolhida']]:[])]}),
'Arma de Jade':v=>({m:[['atq dano',1+(v[2]||0)],...(v[1]?[['dano',v[3]?'2d4':'1d4','eletricidade']]:[])]}),
'Heroísmo':v=>({m:[['atq dano',v[1]?6:4,'contra o inimigo de maior ND']]}),
'Proteção Divina':v=>({m:[[RES,2+(v[1]||0)]]}),
'Percepção Rubra':v=>({m:[['atq refl',1+(v[2]||0)]],def:1+(v[2]||0)}),
'Armamento da Natureza':v=>({m:[['passo',1+(v[4]||0)],...(v[1]||v[3]?[['atq',(v[1]?1:0)+(v[3]||0)]]:[])]}),
'Primor Atlético':v=>({m:[['atle',10],...(v[1]?[['atle',20,'para saltar']]:[])]})};
/* defesa, RD, PV temporários, deslocamento e aprimoramentos que faltavam */
['Armadura Arcana','Escudo da Fé','Vestimenta da Fé','Couraça de Allihanna','Transformação de Guerra','Pele de Pedra','Campo de Força','Caminhos da Natureza'].forEach(n=>E[n]={});
const C_A_C=w=>w.sk!='pont';
Object.assign(AP,{
'Armadura Arcana':v=>({def:5+(v[2]||0)}),'Escudo da Fé':v=>({def:2+(v[3]||0)}),
'Vestimenta da Fé':v=>({def:2+(v[2]||0),...(v[1]?{m:[[RES,2+(v[2]||0)]]}:{}),...(v[3]?{rd:5}:{})}),
'Couraça de Allihanna':v=>({def:2+(v[1]||0),...(v[4]?{m:[[RES,2+(v[1]||0)]]}:{})}),
'Transformação de Guerra':v=>({def:6+(v[1]||0),pvt:30,m:[['atq dano',6+(v[1]||0),'',C_A_C]]}),
'Pele de Pedra':v=>({rd:v[3]?10:5}),'Campo de Força':v=>({pvt:v[3]?70:v[2]?50:30}),'Caminhos da Natureza':()=>({desl:3}),
'Heroísmo':v=>({pvt:40,m:[['atq dano',v[1]?6:4,'contra o inimigo de maior ND']]}),
'Máquina de Combate':v=>({m:[['atle luta',5]],...(v[2]?{def:2+(v[3]||0)}:{})}),
'Punho de Mitral':v=>({m:[['atq ame',v[1]?2:1,'ataque desarmado']]}),
'Voz da Razão':v=>({m:[['conh dipl inti',v[1]?10:5]]}),
'Proteção Contra Magia':v=>({m:[[RES,v[1]?10:5,'contra magia']]}),
'Euforia de Valkaria':v=>({m:[['atq',1+(v[1]||0),'lutando em desvantagem']]}),
'Toque de Megalokk':v=>({m:[['inti',5],['ades atua dipl enga joga',-5]],...(v[3]?{rd:5}:{})})});
/* atributos, energia, cópias, voo e PV temporários rolados */
const op=(de,rot,x)=>{E[de+' · '+rot]={de,...x}};
const ATR={for:'Força',des:'Destreza',con:'Constituição',int:'Inteligência',sab:'Sabedoria',car:'Carisma'};
for(const [n,L] of [['Físico Divino',['for','des','con']],['Mente Divina',['int','sab','car']]]){
 L.forEach(a=>{const k=n+' · '+ATR[a];E[k]={de:n};AP[k]=v=>({atr:[[a,v[3]?4:2]]})});
 const k=n+' · os três (aprimorado)';E[k]={de:n};AP[k]=v=>({atr:L.map(a=>[a,v[4]?4:2])})}
for(const [id,nm] of [['acido','ácido'],['eletr','eletricidade'],['fogo','fogo'],['frio','frio'],['luz','luz'],['trevas','trevas']]){
 const k='Resistência à Energia · '+nm;E[k]={de:'Resistência à Energia'};AP[k]=v=>({rd:{['rd:'+id]:10+5*(v[1]||0)}})}
['Potência Divina','Imagem Espelhada','Vitalidade Fantasma'].forEach(n=>E[n]={});E['Voo']={c:['x:Voando']};
AP['Potência Divina']=v=>({atr:[['for',4+(v[1]||0)]],rd:10+5*(v[2]||0)});
AP['Imagem Espelhada']=v=>({def:6+2*(v[1]||0)});
AP['Vitalidade Fantasma']=v=>({pvt:v[0]||0});
AP['Dispersar as Trevas']=v=>({m:[[RES,4+(v[1]||0)]]});
/* magias de poucas rodadas expiram sozinhas */
const duracao=n=>{const m=typeof CATALOGO!='undefined'&&(CATALOGO.mag||[]).find(x=>x.n==n),r=m&&String(m.du||'').match(/^(\d*)(d?)(\d+) rodada|^(\d+) rodada/i);
 if(!r)return null;return r[4]?+r[4]:r[2]?dR(+r[3]):+(r[1]+r[3])};
function tick(t,n){(t.emg||[]).filter(x=>x.r!=null).forEach(x=>{x.r-=n;if(x.r<=0)tira(t,x.n);else vtSalvaT(t,true)})}
/* bônus em atributo: perícias, ataque e dano que usam o atributo */
function atributos(f,q,vivos,out){let D;vivos.forEach(x=>(def(x).atr||[]).forEach(([a,v])=>{D=D||derive(f);
 const sk=q.tipo=='teste'?q.sk:q.w&&q.w.sk,usa=q.tipo=='dano'?a=='for'&&q.w.sk!='pont':D.sk&&D.sk[sk]&&D.sk[sk].at==a;
 if(usa)out.push({n:'✨ '+x.n,ame:0,mult:0,passo:0,bonus:'+'+v,pm:0,cond:'',fonte:'Efeito ativo',id:q.chave+'|atr|'+x.n+a,on:true})}))}
/* janela de modificadores desligada: soma os efeitos ativos e as condições direto */
addEventListener('load',()=>{if(typeof rmPedir!='function')return;const orig=rmPedir;
 window.rmPedir=function(cfg){const f=cfg.f||(typeof cur=='function'?cur():null);
  if(RMOD.on||!cfg.tab||!f||cfg.semCusto)return orig.apply(this,arguments);
  const L=TABP.linhas(f,cfg.tab).filter(l=>l.on&&(l.fonte=='Efeito ativo'||l.fonte=='Condição'));
  if(!L.length)return orig.apply(this,arguments);
  const bonus=L.map(l=>l.bonus?(/^[+-]/.test(l.bonus)?l.bonus:'+'+l.bonus):'').join('');
  return cfg.run({bonus,passo:L.reduce((a,l)=>a+(l.passo||0),0),ame:L.reduce((a,l)=>a+(l.ame||0),0),obs:L.map(l=>l.n).join(' · ')})}});
/* duração, sustentadas, Imagem Espelhada e variáveis de macro */
const du=n=>{const m=typeof CATALOGO!='undefined'&&(CATALOGO.mag||[]).find(x=>x.n==n);return String(m&&m.du||'')};
const longa=n=>/dia|semana|permanente|^day|^perm/i.test(du((E[n]||{}).de||n));
const fim=t=>(t.emg||[]).slice().forEach(x=>{if(!longa(x.n))tira(t,x.n)});
/* quem parou de sustentar: tira o efeito de todos os tokens */
const solta=n=>(typeof VT!='undefined'&&VT.tokens||[]).forEach(t=>(t.emg||[]).slice().forEach(x=>{if(((E[x.n]||{}).de||x.n)==n)tira(t,x.n)}));
/* ataque que errou um alvo com Imagem Espelhada: uma cópia some (−2 na Defesa) */
function errou(t){const e=(t.efx||[]).find(e=>e.src=='emg'&&e.n=='Imagem Espelhada'&&e.alvo=='def');if(!e||!vtPode(t))return;
 e.v-=2;if(e.v<=0)tira(t,'Imagem Espelhada');else vtSalvaT(t,true);toast('🪞 Uma imagem de '+(t.nome||'alvo')+' sumiu')}
addEventListener('load',()=>{
 if(typeof logRoll=='function'){const lr=logRoll;window.logRoll=function(titulo){const r=lr.apply(this,arguments);
  const m=String(titulo).match(/^Magia: ([^·]+)/),n=m&&m[1].trim();
  if(n&&nomes(n).length&&/sustentad/i.test(du(n))){const f=(typeof MJ!='undefined'&&MJ.f)||(typeof cur=='function'&&cur()),t=f&&toks(f)[0];
   if(t&&vtPode(t)&&!(t.sus||[]).some(s=>s.n==n)){(t.sus=t.sus||[]).push({n,pm:1});vtSalvaT(t,true)}}
  return r}}
 /* @efatq, @efdano e @efres para usar nas macros */
 if(typeof mcVars=='function'){const mv=mcVars;window.mcVars=function(f,D){const V=mv.apply(this,arguments);V.efatq=V.efdano=V.efres=0;
  toks(f).slice(0,1).forEach(t=>(t.emg||[]).forEach(x=>(def(x).m||[]).forEach(([a,v,cond])=>{if(cond||typeof v!='number')return;const l=a.split(' ');
   if(l.includes('atq'))V.efatq+=v;if(l.includes('dano'))V.efdano+=v;if(l.includes('fort'))V.efres+=v})));return V}}});
const def=x=>{const d=E[x.n]||{};return AP[x.n]?{...d,...AP[x.n](x.ap||{})}:d};
const rotulo=x=>{const d=def(x),v=(d.m||[]).find(y=>typeof y[1]=='number');return x.n+(x.ap&&v?' '+(v[1]>0?'+':'')+v[1]:'')};
const lerAp=t=>{const o={};for(const m of String(t||'').matchAll(/aprimoramento (\d+)(?: ×(\d+))?/g))o[m[1]]=+(m[2]||1);return o};
const enc=(n,ap)=>n+(Object.keys(ap).length?'~'+Object.entries(ap).map(e=>e.join('.')).join(','):'');
const dec=k=>{const [n,a]=k.split('~');return a?{n,ap:Object.fromEntries(a.split(',').map(p=>p.split('.').map(Number)))}:{n}};
const nomes=n=>Object.keys(E).filter(k=>k==n||E[k].de==n);
const toks=f=>(typeof VT!='undefined'&&VT.tokens||[]).filter(t=>{try{const x=vtFicha(t);return x&&f&&x.id==f.id}catch(e){return false}});
const ativos=f=>[...new Set(toks(f).flatMap(t=>(t.emg||[]).map(x=>x.n)))];
/* condições do token nas rolagens da ficha completa (a mini-ficha do VTT já soma sozinha) */
function condicoes(f,q,out){const t=toks(f)[0];if(!t||q.vtt||!window.VX||!VX.condMod||!['teste','atq'].includes(q.tipo))return;
 const c=VX.condMod(t,q.tipo=='atq'?'atq':'per',q.sk,derive(f),q.w);if(c.v)out.push({n:c.n.join(', '),ame:0,mult:0,passo:0,bonus:c.v,pm:0,cond:'',fonte:'Condição',id:q.chave+'|cond',on:true})}
/* pede ao mestre, pelo chat, quando o jogador não controla o token */
function pede(t,n,ap){if(typeof chEnvia!='function')return toast('Peça ao mestre para aplicar.');
 const det=Object.entries(ap||{}).map(([i,v])=>'aprimoramento '+i+' ×'+v);det.push('pedido para '+(t.nome||'um token'));
 chEnvia('roll',[{titulo:'Magia: '+(E[n].de||n),formula:'',detalhe:det.join(' · '),total:'🙏'}],'',false,'');toast('Pedido enviado ao mestre.')}
function linhas(f,q){const out=[],marc=f.tabp||{},vivos=new Map(toks(f).flatMap(t=>(t.emg||[]).map(x=>[x.n,x])));
 condicoes(f,q,out);atributos(f,q,vivos,out);
 vivos.forEach((x,n)=>(def(x).m||[]).forEach(([alvos,v,cond,arma],i)=>{if((arma&&q.w&&!arma(q.w))||(window.REQ&&REQ(cond,f,q)===false))return;
  const a=alvos.split(' ');
  const l={n:'✨ '+rotulo(x),ame:0,mult:0,passo:0,bonus:0,pm:0,cond:cond||'',fonte:'Efeito ativo',id:q.chave+'|emg|'+n+'|'+i};
  if(q.tipo=='teste'){if(!a.includes(q.sk))return;l.bonus=v}
  else if(q.tipo=='atq'){if(a.includes('ame'))l.ame=v;if(a.includes('atq')||a.includes(q.w.sk))l.bonus=v;else if(!l.ame)return}
  else if(a.includes('passo'))l.passo=v;else if(a.includes('dano'))l.bonus=v;else return;
  if(l.bonus&&!String(l.bonus).startsWith('-'))l.bonus='+'+l.bonus;
  l.on=marc[l.id]!==undefined?marc[l.id]:!cond;out.push(l)}));
 return out}
function chip(p){const m=String(p.titulo||'').match(/^Magia: ([^·]+)/);if(!m)return '';
 const n=m[1].trim(),L=nomes(n);if(!L.length)return '';const ap=lerAp(p.detalhe);if(n=='Vitalidade Fantasma')ap[0]=parseInt(p.total,10)||0;const k=enc(n,ap);
 return `<span class="emg${L.every(x=>E[x].neg)?' neg':''}" draggable="true" data-emg="${k}" title="Arraste até um token (ou selecione o token e clique)">✨ ${n}${L.length>1||!E[n]?' ▾':''}</span>`}
/* poder com teste de resistência no texto: confirma a falha antes de aplicar */
function falhouRes(n){const p=typeof CATALOGO!='undefined'&&(CATALOGO.pod||[]).find(x=>x.n==n),m=p&&String(p.d||'').match(/(Fortitude|Reflexos|Vontade)[^.]{0,30}(evita|anula|CD )/);
 if(!m)return true;
 const v=prompt(`${n}: teste de ${m[1]} do alvo.\nDigite "bônus CD" para rolar (ex.: 5 18). Deixe vazio para aplicar direto.`,'');
 if(v===null)return false;const x=v.match(/(-?\d+)\D+?(\d+)/);if(!v.trim())return true;if(!x){toast('Use o formato: bônus CD');return false}
 const d=1+Math.floor(Math.random()*20),tot=d+ +x[1],passou=tot>=+x[2];
 toast(`${m[1]}: ${d} ${+x[1]<0?'−':'+'} ${Math.abs(+x[1])} = ${tot} vs CD ${x[2]} → ${passou?'passou':'falhou'}`);return !passou}
/* solta/clica: uma opção aplica direto; várias abrem a escolha */
function escolher(T,key){const {n,ap}=dec(key),L=nomes(n),vai=k=>{if(!falhouRes(n))return;T.forEach(t=>aplica(t,k,ap))};
 if(L.length==1)return vai(L[0]);
 const d=document.createElement('dialog');d.className='emgesc';
 d.innerHTML=`<b>✨ ${n}</b>${L.map((k,i)=>`<button type="button" class="emg${E[k].neg?' neg':''}" data-i="${i}">${k==n?'aliado':k.startsWith(n+' · ')?k.slice(n.length+3):'inimigo'}</button>`).join('')}<button type="button">Cancelar</button>`;
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)vai(L[+b.dataset.i]);d.close()};
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
/* tira da lista os efeitos de condição cujas rodadas já acabaram */
function faxina(t){if(!t.emg)return;t.emg=t.emg.filter(x=>{const d=def(x);return d.m||d.def||d.atr||d.rd||d.pvt||d.desl||x.r>0||!(x.c||[]).length||x.c.some(id=>(t.cond||[]).some(c=>c.id==id))});if(!t.emg.length)delete t.emg}
function aplica(t,n,ap){const x0={n,...(ap&&Object.keys(ap).length&&AP[n]?{ap}:{})},d=def(x0);if(!E[n]||!t)return;
 if(!vtPode(t))return pede(t,n,ap);
 faxina(t);if((t.emg||[]).some(x=>x.n==n))return toast(n+' já está ativo.');
 const c=[];(d.c||[]).forEach(s=>{const x=s.match(/^(.*?)(?::(d?)(\d+))?$/),id=x[1],r=x[3]?(x[2]?dR(+x[3]):+x[3]):null;
  const ja=(t.cond||[]).find(y=>y.id==id),meu=(t.emg||[]).some(e=>(e.c||[]).includes(id));
  if(!ja)(t.cond=t.cond||[]).push(id.startsWith('x:')?{id,r,n:id.slice(2),ic:'✨'}:{id,r});
  else{if(!meu)return;if(ja.r!=null)ja.r=r==null?null:Math.max(ja.r,r)}   /* condição posta à mão fica como está */
  c.push(id)});
 const ef=['def','rd','desl'].flatMap(a=>!d[a]?[]:typeof d[a]=='object'?Object.entries(d[a]):[[a,d[a]]]);
 if(!vtFicha(t))(d.m||[]).forEach(([a,v,cond])=>{if(cond||typeof v!='number')return;   /* ameaça sem ficha: vira efeito do token */
  if(a==RES)ef.push(['res',v]);else{if(a.startsWith(PER))ef.push(['per',v]);else if(a.split(' ').includes('atq'))ef.push(['atk',v]);if(a.split(' ').includes('dano'))ef.push(['dano',v])}});
 ef.forEach(([alvo,v],i)=>(t.efx=t.efx||[]).push({id:'emg'+Date.now()+i,n,alvo,v,r:null,c:1,src:'emg'}));
 const fa=vtFicha(t);(d.atr||[]).forEach(([a,v])=>{if(a=='des'&&!(fa&&(fa.inv||[]).some(i=>i.eq&&i.tipo=='armadura'&&i.pesada)))(t.efx=t.efx||[]).push({id:'emg'+Date.now()+'d',n,alvo:'def',v,r:null,c:1,src:'emg'})});
 if(longa(n))(t.efx||[]).forEach(e=>{if(e.src=='emg'&&e.n==n)e.c=0});
 if(d.pvt){t.pvt=Math.max(+t.pvt||0,d.pvt);const f=vtFicha(t);if(f&&f.pv){f.pv.t=Math.max(+f.pv.t||0,d.pvt);if(typeof save=='function')save()}}
 const dur=duracao(d.de||n);
 (t.emg=t.emg||[]).push({...x0,c,...(dur?{r:dur}:{})});vtSalvaT(t,true);toast('✨ '+rotulo(x0)+' aplicado');if(typeof vtDraw=='function')vtDraw()}
function tira(t,n){const x=(t.emg||[]).find(e=>e.n==n);if(!x||!vtPode(t))return;
 t.emg=t.emg.filter(e=>e!=x);const outros=new Set(t.emg.flatMap(e=>e.c||[]));if(!t.emg.length)delete t.emg;
 if(t.cond){t.cond=t.cond.filter(c=>!(x.c||[]).includes(c.id)||outros.has(c.id));if(!t.cond.length)delete t.cond}
 if(t.efx){t.efx=t.efx.filter(e=>!(e.src=='emg'&&e.n==n));if(!t.efx.length)delete t.efx}
 vtSalvaT(t,true);if(typeof vtDraw=='function')vtDraw()}
const limpa=t=>(t.emg||[]).slice().forEach(x=>tira(t,x.n));
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-emg]');if(c){e.dataTransfer.setData('text/plain','emg:'+c.dataset.emg);e.dataTransfer.setData('application/x-emg',c.dataset.emg)}});
document.addEventListener('click',e=>{const off=e.target.closest&&e.target.closest('[data-emgon]');
 if(off){const t=miniTok();if(t){tira(t,off.dataset.emgon);redesenha()}return}
 const c=e.target.closest&&e.target.closest('[data-emg]');if(!c)return;
 if(c.closest('.emgmini')){const t=miniTok();if(t){escolher([t],c.dataset.emg);redesenha()}return}
 const T=window.VX&&VX.selecionados?VX.selecionados():[];if(!T.length)return toast('Selecione um token e clique no efeito.');escolher(T,c.dataset.emg)});
const temToken=f=>toks(f).length>0;
/* bloco da mini-ficha: efeitos que este personagem pode aplicar + os que já estão no token */
function miniHTML(t,f){
 const meus=[...(typeof fontes=='function'?fontes(f).map(x=>x.o):f.pod||[]),...(f.mag||[])].map(o=>o&&o.n).filter(n=>n&&nomes(n).some(k=>!E[k].soToken));
 const vivos=(t.emg||[]).map(x=>x.n),h=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const soltos=[...new Set(meus)].filter(n=>!vivos.includes(n)).sort((a,b)=>a.localeCompare(b,'pt'));
 if(!vivos.length&&!soltos.length)return '';
 return `<div class="emgmini"><small>✨ Situacionais: arraste até um token ou mini-ficha, ou clique para ligar e desligar</small><div>${vivos.map(n=>`<button type="button" class="emg on" data-emgon="${h(n)}" title="Ativo. Clique para remover">✓ ${h(n)} ✕</button>`).join('')}${soltos.map(n=>`<span class="emg" draggable="true" data-emg="${h(n)}">✨ ${h(n)}</span>`).join('')}</div></div>`}
const miniTok=()=>VT.tokens.find(t=>t.id==VT.mf),redesenha=()=>{if(typeof vtMF=='function'){VT.mfH='';vtMF()}};
const naMini=e=>e.target.closest&&e.target.closest('#vtmf,.vtmfx');
const arrasta=e=>!!e.dataTransfer&&[...e.dataTransfer.types].includes('application/x-emg');
document.addEventListener('dragover',e=>{if(arrasta(e)&&naMini(e)){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
document.addEventListener('drop',e=>{if(!arrasta(e)||!naMini(e))return;e.preventDefault();const t=miniTok();if(t){escolher([t],e.dataTransfer.getData('application/x-emg'));redesenha()}});
return{temToken,miniHTML,E,chip,linhas,ativos,aplica,tira,tick,limpa,fim,solta,errou,faxina,escolher}})();
