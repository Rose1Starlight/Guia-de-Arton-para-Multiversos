/* =====================================================================
   BARDO e variantes (Magimarcialista, Metaleiro, Capoeirista, Ator Pornô).
   Motor de ações (músicas, apresentações), estados (Inspiração, cargas,
   Ginga, Jogo da Morte), passivos e magias extras.
   Linhas de rolagem: tabela-poderes.js (bloco “Bardo”).
   Durações de 1 turno usam o campo e.rod (ver barbaro.js).
   ===================================================================== */
const BRD=(()=>{
const tem=(f,n)=>(f.pod||[]).some(p=>p.n==n&&p.on!==false);
const algum=(f,...L)=>L.some(n=>tem(f,n));
const qtd=(f,n)=>(f.pod||[]).filter(p=>p.n==n).length;
const total=f=>(f.classes||[]).reduce((a,c)=>a+(+c.niv||0),0)||1;
const CL=/^(Bardo|Magimarcialista|Metaleiro|Capoeirista|Ator Pornô)/;
const nv=f=>(f.classes||[]).filter(c=>CL.test(c.n||'')).reduce((a,c)=>a+(+c.niv||0),0)||total(f);
const circ=f=>[1,6,10,14].filter(n=>nv(f)>=n).length;
const passoNv=(n,de,cada)=>n<de?0:1+Math.floor((n-de)/cada);
const armas=f=>(f.inv||[]).filter(i=>i.eq&&i.tipo=='arma');
const pesada=f=>!!(typeof paPes=='function'&&paPes(f));
const armadura=f=>(f.inv||[]).some(i=>i.eq&&i.tipo=='armadura');
const LEVE=/adaga|espada curta|foice|machadinha|punhal|canivete|navalha|soco|nunchaku|\bsai\b|desarmado/i;
const leve=w=>!!w&&w.sk!='pont'&&(w.id=='des'||LEVE.test(w.n||''));

/* ---------- estados ---------- */
const inspJ=f=>{const v=f.tabp&&f.tabp['cena|Inspiração'];return typeof v=='number'?v:v===true?0:null};
const bonusInsp=f=>inspJ(f)===null?0:(1+inspJ(f))*(f.brdSerenata&&tem(f,'Serenata de Amor')?2:1);
const efx=(f,pex)=>(f.ef||[]).some(e=>e.pex==pex&&e.on);
const cargas=(f,k)=>num((f.brdC||{})[k]);
const magificado=f=>tem(f,'Magificação')&&cargas(f,'a')>0&&cargas(f,'m')>0;
const asEsp=f=>tem(f,'Ás de Espadas')&&armas(f).some(w=>/canora/i.test(w.n));
const ginga=f=>efx(f,'brdGinga');
const inspirado=f=>inspJ(f)!==null||magificado(f)||asEsp(f)||ginga(f)||efx(f,'brdEns');
const cdMais=f=>(tem(f,'Arte Mágica')&&inspirado(f)?2:0)+(tem(f,'Crescendo Vitorioso')?cargas(f,'m'):0);
const meio=f=>f.brdMeio!==false&&inspirado(f)&&(tem(f,'Artista Completo')||tem(f,'Profissional do Sexo'));

/* ---------- passivos ---------- */
if(typeof PA!='undefined'){
 const DES=['acro','cava','furt','inic','ladi','pont','refl'];
 Object.assign(PA,{
  'Inspiração Resoluta':f=>{const b=bonusInsp(f);return b?{def:b}:{}},
  'Ás de Espadas':f=>asEsp(f)?{'sk:atua':2}:{},
  'Ginga Acrobática (Antigo)':(f,atr)=>pesada(f)?{}:{'sk:atua':Math.min(Math.max(0,atr.des),nv(f))},
  'Cordão de Ouro':(f,atr)=>Object.fromEntries(DES.map(k=>['sk:'+k,atr.car])),
  'Ginga':(f,atr)=>armadura(f)?{}:{def:Math.min(Math.max(0,atr.car),nv(f))},
  'Triunfo do Amor':f=>({pm:nv(f)*num(f.brdAmor)}),
  'Crescendo Vitorioso':f=>{const a=cargas(f,'a');return a?{atk:a,dano:a}:{}},
  'Música: Jogo da Morte (Antigo)':f=>f.brdMorte?{def:f.brdMorte}:{}});
 Object.assign(PA_ROT,{'sk:atua':'Atuação',atk:'Ataque',dano:'Dano','sk:acro':'Acrobacia','sk:cava':'Cavalgar','sk:furt':'Furtividade','sk:inic':'Iniciativa','sk:ladi':'Ladinagem','sk:pont':'Pontaria','sk:refl':'Reflexos'});
}
/* passos de dano: Pé de Martelo, Mestre da Roda */
const passo=(f,w)=>{let n=0;
 if(tem(f,'Pé de Martelo')&&leve({...w,id:w.id||(w.des?'des':'')}))n+=passoNv(nv(f),3,6);
 if(tem(f,'Mestre da Roda (Antigo)')&&(w.id=='des')&&inspirado(f))n+=circ(f)>=4?2:1;
 return n};

/* Artista Completo / Profissional do Sexo: PM pela metade enquanto inspirado */
const g0=window.gastarCusto;
if(typeof g0=='function')window.gastarCusto=function(f,c){if(c&&num(c.pm)>1&&meio(f))c={...c,pm:Math.max(1,Math.floor(num(c.pm)/2))};return g0.call(this,f,c)};

/* ---------- gatilhos da Inspiração ---------- */
function temp(f,k,n,motivo){if(!(n>0)||!f[k])return;f[k].t=Math.max(num(f[k].t),n);if(typeof toast=='function')toast(`${motivo}: ${n} ${k=='pv'?'PV':'PM'} temporários`)}
function sync(f){if(!f||!Array.isArray(f.pod))return;const b=bonusInsp(f);
 if(b&&!f.brdI){f.brdI=1;
  if(tem(f,'Inspiração Revigorante'))temp(f,'pv',5*b,'Inspiração Revigorante');
  if(tem(f,'Inspiração Espirituosa')&&!f.tabp['cena|brdEsp']){f.tabp['cena|brdEsp']=true;temp(f,'pm',b,'Inspiração Espirituosa')}}
 else if(!b&&f.brdI)delete f.brdI}
const d0=window.derive;
if(typeof d0=='function')window.derive=function(f){const antes=!!f.brdI,D=d0.apply(this,arguments);
 try{sync(f);if(antes!=!!f.brdI)return d0.apply(this,arguments)}catch(e){console.warn(e)}return D};

/* ---------- apoio ---------- */
const op={};
const log=(a,b,c,d)=>{if(typeof logRoll=='function')logRoll(a,b,c,d)};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const fim=f=>{save();renderFichas()};
function efeito(f,n,alvo,v,pex,rod){f.ef=f.ef||[];f.ef=f.ef.filter(e=>!(e.pex==pex&&e.alvo==alvo&&e.n==n));f.ef.push({n,alvo,v,on:true,cena:true,pex,...(rod?{rod}:{})})}
/* fichas dos tokens marcados no VTT (aliados), sem a própria */
const marcados=f=>{try{const ids=new Set([...(VX.ms||[])].map(String));if(VT.sel!=null)ids.add(String(VT.sel));return vtToks().filter(t=>ids.has(String(t.id))).map(t=>({t,f:vtFicha(t)})).filter(x=>x.f!==f)}catch(e){return []}};
function nosAliados(f,n,efs,rod){const L=marcados(f).filter(x=>x.f&&vtFichaEd(x.f));L.forEach(x=>efs.forEach(([a,v])=>efeito(x.f,n,a,v,'brdAl',rod)));return L.length}
const periciasEf=(f,v)=>[['per',v]];
function aliados(f){const b=bonusInsp(f);if(!b)return;const e=periciasEf(f,b);
 if(tem(f,'Inspiração Resoluta'))e.push(['def',b]);if(tem(f,'Inspiração Marcial'))e.push(['dano',b]);
 const L=marcados(f).filter(x=>x.f&&vtFichaEd(x.f));if(!L.length)return toast('Marque no VTT os tokens dos aliados (com ficha que você possa editar).');
 L.forEach(x=>{e.forEach(([a,v])=>efeito(x.f,'Inspiração de '+(f.nome||'bardo'),a,v,'brdAl'));
  if(tem(f,'Inspiração Revigorante'))temp(x.f,'pv',5*b,'Inspiração Revigorante');if(tem(f,'Inspiração Espirituosa'))temp(x.f,'pm',b,'Inspiração Espirituosa')});
 toast(`Inspiração aplicada em ${L.length} aliado(s)`);fim(f)}

/* ---------- AÇÕES ----------
   pm: custo · mais: [teto, rótulo] de PM extras em passos `de` · opc: [chave, rótulo, PM, poder exigido]
   t: 1 = rola Atuação · cd: CD fixa · res: resistência (CD por Car; 'opo' = oposto)
   dado(f,x,op): expressão de dano/cura · txt(f,x,op,tot) · fx(f,x,op,tot): efeitos na ficha */
const passos=(f,cada=4)=>Math.floor((nv(f)-1)/cada);
const A={
 'Música: Balada Fascinante':{m:1,pm:1,res:'opo',opc:[['massa','em Massa',2,'Fascinar em Massa']],txt:()=>'fascinado enquanto você se concentrar (hostil ou em combate: +5)'},
 'Manipular':{pm:1,res:'Vontade',opc:[['massa','em Massa',2,'Manipular em Massa']],txt:()=>'criatura fascinada fica enfeitiçada até o fim da cena'},
 'Música: Canção Assustadora':{m:1,pm:1,res:'opo',txt:()=>'quem falhar fica abalado até o fim da cena'},
 'Música: Sonata da Distração':{m:1,pm:1,res:'opo',txt:()=>'quem falhar fica desprevenido por 1 rodada'},
 'Música: Melodia Curativa':{m:1,pm:1,mais:f=>nv(f)-1,cura:1,dado:(f,x)=>(1+x)+'d6',opc:[['rest','Restauradora (remove condição)',2,'Melodia Restauradora']],txt:(f,x,o)=>o.rest?'cura e remove uma condição':'criaturas escolhidas recuperam PV'},
 'Música: Marcha Vitoriosa':{m:1,pm:1,t:1,txt:(f,x,o,t)=>`aliados: +${Math.floor(t/10)} no dano por 1 rodada`,fx:(f,x,o,t)=>{const b=Math.floor(t/10);if(b){efeito(f,'Marcha Vitoriosa','dano',b,'brd',1);nosAliados(f,'Marcha Vitoriosa',[['dano',b]],1)}}},
 'Música: Canção Mortal':{m:1,pm:1,res:'Vontade',opc:[['sof','Sofrência',2,'Sofrência']],dado:(f,x,o)=>(o.sof?3:1)+'d12',txt:(f,x,o)=>`esmorecidas e perdem esses PM (passou: frustrado e 1d4 PM; sem PM: −${o.sof?10:5})`},
 "Música: Rock N' Roll":{m:1,pm:1,res:'Vontade',txt:f=>'forçadas a dançar (ação padrão) enquanto sustentar'+(tem(f,'Agitar a Platéia')?'; falha por 10+ agride outra criatura':'')},
 "Música: Rock N' Roll (Antigo)":{m:1,pm:1,res:'Vontade',txt:f=>'gastam todas as ações dançando'+(tem(f,'Agitar a Platéia (Antigo)')?'; falha por 10+ fica enfurecida':'')},
 'Música: Cantiga Animada (Antigo)':{m:1,pm:1,mais:f=>8,de:2,opc:[['ins','Cantiga Inspiradora (+1d6 dano)',2,'Cantiga Inspiradora (Antigo)']],txt:(f,x)=>'dado de auxílio d'+Math.min(12,4+x)+' no próximo teste'},
 'Acorde Místico':{pm:0,res:'opo',opc:[['linha','Linha de 9 m (Harmonia)',1,'Harmonia da Dissonância'],['linha2','Linha de 9 m (Harmonia)',1,'Harmonia da Dissonância (Antigo)']],
   dado:f=>circ(f)+(tem(f,'Acorde Poderoso')?'d10':'d6'),txt:(f,x,o)=>'dano de essência; se vencer: '+(o.linha||o.linha2?'surdas':tem(f,'Acorde Poderoso')?'desprevenida (alcance médio)':'vulnerável 1 rodada')},
 'Zombaria':{pm:2,mais:passos,res:'opo',dado:(f,x)=>(2+x)+'d6',txt:()=>'dano psíquico; quem falhar fica alquebrado 1 rodada'},
 'Zombaria Provocante (Antigo)':{pm:2,mais:passos,res:'opo',dado:(f,x)=>(2+x)+'d6',txt:()=>'dano psíquico; quem falhar fica alquebrado até o fim da próxima rodada'},
 'Sinfonia da Destruição':{pm:2,mais:f=>2*Math.floor(nv(f)/4),de:2,res:'',opc:[['trevas','Filho das Trevas',2,'Filho das Trevas'],['mov','Bater Cabeça: movimento',2,'Bater Cabeça'],['pad','Bater Cabeça: padrão',4,'Bater Cabeça']],
   dado:(f,x)=>nv(f)>=13?((2+x)/2)+'d6':'',txt:(f,x)=>{const p=1+x/2,n=nv(f);return `inimigos: −${p} em perícias${n>=5?', dano':''}${n>=9?' e Defesa':''} até o fim da cena${n>=13?' e dano de trevas':''}`}},
 'Paródia':{pm:1,t:1,num:'PM da magia',cdf:o=>15+num(o.n),txt:()=>'se passar, pode lançar essa magia até o fim do próximo turno'},
 'Prestidigitação':{pm:0,t:1,num:'PM da magia',cdf:o=>15+num(o.n),txt:()=>'se passar, magia como ação livre (falhou: perde os PM)'},
 'Ressoar':{pm:2,t:1,num:'PM da magia',cdf:o=>15+num(o.n),txt:()=>'um aliado inspirado recebe o efeito básico'},
 'Recitar Poesias':{pm:0,t:1,cd:25,txt:(f,x,o,t)=>t>=25?`+${Math.min(circ(f),1+Math.floor((t-25)/10))} PM para aprimoramentos (pergaminho)`:'falhou'},
 'Celebridade Artoniana':{pm:3,res:'opo',txt:()=>'se vencer: +5 em perícias contra a fã, −5 dela contra você'},
 'Dança da Distração':{pm:2,t:1,cd:20,txt:(f,x,o,t)=>t>=20?`aliado adjacente: +${1+Math.floor((t-20)/10)} na Defesa e ataque`:'falhou',fx:(f,x,o,t)=>{if(t>=20){const b=1+Math.floor((t-20)/10);nosAliados(f,'Dança da Distração',[['def',b],['atk',b]],1)}}},
 'Ginga Distratora (Antigo)':{pm:2,t:1,cd:20,txt:(f,x,o,t)=>t>=20?`aliado adjacente: +${1+Math.floor((t-20)/10)} na Defesa e ataque`:'falhou',fx:(f,x,o,t)=>{if(t>=20){const b=1+Math.floor((t-20)/10);nosAliados(f,'Ginga Distratora',[['def',b],['atk',b]],1)}}},
 'Canção de Ninar':{pm:0,t:1,cdf:(o,f)=>20+nv(f),txt:()=>'se passar: categoria de descanso +1'},
 'Canção de Fogueira (Antigo)':{pm:0,t:1,cd:20,txt:()=>'se passar: categoria de descanso +1'},
 'Grandes Festejos':{pm:0,t:1,txt:(f,x,o,t)=>`gaste 1d10 × ${nv(f)} TO · +${Math.min(circ(f),Math.floor(t/10))} em perícias até o fim do dia (não acumula com Inspiração)`},
 'Folia (Antigo)':{pm:0,t:1,txt:(f,x,o,t)=>`gaste 1d10 × ${nv(f)} TO · +${Math.floor(t/10)} em perícias até o fim do dia (não acumula com Inspiração)`},
 'Dar uma Moral':{pm:0,t:1,txt:()=>'vale como Mudar Atitude em relação à pessoa elogiada'},
 'Dar Uma Moral (Antigo)':{pm:0,txt:()=>'teste de Diplomacia ou Enganação CD 20 (1 hora): atitude do NPC sobe um passo'},
 'Apresentação Impactante':{pm:0,txt:()=>'o próximo teste de ataque ou resistência de cada inimigo usa o pior de 2d20'},
 'História de Acampamento':{pm:0,txt:f=>`até ${nv(f)} pessoas: +1 PM por nível na recuperação do dia`},
 'Dança das Lâminas':{pm:1,txt:()=>'após magia de ação padrão: ataque corpo a corpo como ação livre'},
 'Chute Relâmpago':{pm:1,txt:()=>'ataque desarmado como ação livre (1/rodada)'},
 'Provocação':{pm:1,num:'bônus da ação vulgar',txt:(f,x,o)=>`bônus +${num(o.n)+1} na CD da próxima magia`,fx:(f,x,o)=>efeito(f,'Provocação','cd',num(o.n)+1,'brd',1)},
 'Apresentar-se':{pm:0,t:1,cd:25,txt:(f,x,o,t)=>t>=25?'próximo Ensaio custa −2 PM':'falhou',fx:(f,x,o,t)=>{if(t>=25)f.brdApres=1}},
 'Ensaio Pornográfico':{pm:3,mais:f=>2*Math.floor(nv(f)/4),de:2,txt:(f,x)=>`participantes: +${1+x/2} em perícias e sob Inspiração enquanto durar o estímulo`,
   fx:(f,x)=>{delete f.brdApres;const e=periciasEf(f,1+x/2);e.forEach(([a,v])=>efeito(f,'Ensaio Pornográfico',a,v,'brdEns'));nosAliados(f,'Ensaio Pornográfico',e)}}
};
const chave=(n,k)=>n+'|'+k;
function usar(f,n){const a=A[n];if(!a||!tem(f,n))return;const o={};
 for(const [k,,,req] of a.opc||[])o[k]=!!op[chave(n,k)]&&tem(f,req);
 o.n=op[chave(n,'n')];const x=a.mais?+op[chave(n,'x')]||0:0;
 let pm=a.pm+x;for(const [k,,c] of a.opc||[])if(o[k])pm+=c;
 if(a.m){if(op.pout&&tem(f,'Pout-Pourri'))pm+=2;if(op.voz&&tem(f,'Discípulo de Canora'))pm+=1}
 if(n=='Ensaio Pornográfico'&&f.brdApres)pm=Math.max(0,pm-2);
 if(!paga(f,n,pm))return;const D=derive(f);
 let tot=0,det=[];
 if(a.t||a.res=='opo'){const r=rolar('1d20+'+D.sk.atua.tot,1);tot=r.tot;det.push('Atuação '+r.tot+' ('+r.det+')')}
 const cd=a.cd||(a.cdf?a.cdf(o,f):0),cdR=a.res&&a.res!='opo'?10+D.meio+D.atr.car+cdMais(f)+(typeof PEXT=='object'?PEXT.cdExtra(f,D):0):n=='Sinfonia da Destruição'?0:0;
 const cab=[pm+' PM',a.res=='opo'?'oposto à Vontade':'',cdR?`${a.res} CD ${cdR}`:'',cd?`CD ${cd}: ${tot>=cd?'passou':'falhou'}`:''].filter(Boolean).join(' · ');
 const ex=a.dado?a.dado(f,x,o):'';let val=a.res=='opo'||a.t?tot:'usado';
 if(ex){const r=rolar(ex,1);val=r.tot;det.push((a.cura?'cura ':'')+ex+': '+r.det);
  if(a.cura&&typeof vtmPvMuda=='function')marcados(f).forEach(y=>vtmPvMuda(y.t.id,r.tot,'cura',n))}
 det.push(a.txt(f,x,o,tot));if(a.fx)a.fx(f,x,o,tot);
 log(n,cab,det.join(' · '),val);fim(f)}

/* ---------- Inspiração, cargas, Ginga, Jogo da Morte ---------- */
function inspirar(f){if(inspJ(f)!==null)return;const j=Math.min(+op.insp||0,Math.floor((nv(f)-1)/4));
 if(!paga(f,'Inspiração',2+2*j))return;(f.tabp=f.tabp||{})['cena|Inspiração']=j;derive(f);fim(f)}
function encerrar(f){if(f.tabp)delete f.tabp['cena|Inspiração'];f.ef=(f.ef||[]).filter(e=>e.pex!='brdEns');derive(f);fim(f)}
const maxC=(f,D)=>Math.max(0,D.atr.car);
function carga(f,k,d){const D=derive(f),c=f.brdC||(f.brdC={});c[k]=Math.max(0,Math.min(maxC(f,D),num(c[k])+d));fim(f)}
const dobra=f=>op.sublime&&tem(f,'Arte Sublime')?2:1;
function gastaC(f,k,q){if(cargas(f,k)<q){toast('Cargas insuficientes');return false}f.brdC[k]-=q;return true}
function rdDanca(f){const q=dobra(f);if(!gastaC(f,'a',q))return;efeito(f,'Dança Defensiva','rd',10*q,'brd',1);fim(f)}
function golpe(f){const D=derive(f),m=f.tabp||(f.tabp={}),k='cena|brdGolpe',ja=num(m[k]);if(ja>=D.nivel)return toast('Limite da cena atingido');
 const q=Math.min(2,D.nivel-ja);m[k]=ja+q;f.pm.t=num(f.pm.t)+q;log('Golpe Mágico','PM temporários','acerto corpo a corpo',`+${q}`);fim(f)}
function lembrete(f){const q=circ(f);f.pm.v=Math.min(derive(f).pmMax,num(f.pm.v)+q);log('Lembrete Mortal','inimigo caiu','recupera PM',`+${q}`);fim(f)}
function morte(f,k){if(k=='on'){if(!f.brdMorte&&!paga(f,'Música: Jogo da Morte (Antigo)',1))return;f.brdMorte=f.brdMorte||1}
 else if(k=='hit')f.brdMorte++;else if(k=='fim')delete f.brdMorte;
 else if(tem(f,'Pé de Martelo (Antigo)')&&confirm('Gastar 2 PM (Pé de Martelo) para não encerrar?')){if(!paga(f,'Pé de Martelo (Antigo)',2))return;f.brdMorte=1}else delete f.brdMorte;
 f.ef=(f.ef||[]).filter(e=>e.pex!='brdMorte');if(f.brdMorte)efeito(f,'Jogo da Morte','dano',2*f.brdMorte,'brdMorte');fim(f)}
function gingar(f){efeito(f,'Ginga','',0,'brdGinga',1);fim(f)}

/* ---------- magias: escolas e vagas extras ---------- */
const focou=f=>algum(f,'Focar na Carreira','Foco na Carreira (Antigo)');
const nEsc=f=>3+(focou(f)?1:0);
const escolas=f=>(f.brdEsc||[]).slice(0,nEsc(f));
function vagas(f){const L=[];for(let i=0;i<qtd(f,'Aumentar Repertório')*2;i++)L.push(['aum'+i,'Aumentar Repertório',circ(f),1]);
 if(algum(f,'Repertório Completo','Repertório Completo (Antigo)'))L.push(['comp','Repertório Completo (5º)',5,5]);return L}
const opcoes=(f,[,,max,min])=>(CATALOGO.mag||[]).filter(m=>escolas(f).includes(m.es)&&+m.ci<=max&&+m.ci>=min).sort((a,b)=>a.ci-b.ci||a.n.localeCompare(b.n));
function poeMagia(f,nome,pex){f.mag=(f.mag||[]).filter(m=>m.pex!=pex);const s=nome&&(CATALOGO.mag||[]).find(m=>m.n==nome);
 if(s&&!f.mag.some(m=>m.n==s.n))f.mag.push({...JSON.parse(JSON.stringify(s)),id:uid(),pex});fim(f)}

/* ---------- painel na ficha ---------- */
const bt=(a,rot,on)=>`<button type="button" class="mini${on?' on':''}" data-brd="${esc(a)}">${esc(rot)}</button>`;
const sel=(k,L,v,rot)=>`<select data-brds="${esc(k)}" aria-label="${esc(rot)}">${L.map(([x,t])=>`<option value="${esc(x)}"${String(x)==String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
const ck=(k,rot,v=op[k])=>`<label><input type="checkbox" data-brds="${esc(k)}"${v?' checked':''}> ${esc(rot)}</label>`;
function html(f){if(!f||!Array.isArray(f.pod)||!(f.classes||[]).some(c=>CL.test(c.n||''))&&!algum(f,'Inspiração',...Object.keys(A)))return '';
 let D;try{D=derive(f)}catch(e){return ''}const L=[],n=nv(f);
 if(tem(f,'Inspiração')){const j=inspJ(f);
  if(j===null)L.push(sel('insp',Array.from({length:1+Math.floor((n-1)/4)},(_,i)=>[i,`${2+2*i} PM: +${1+i}`]),op.insp||0,'PM da Inspiração')+' '+bt('inspirar','Inspirar'));
  else L.push(`<b>Inspiração +${bonusInsp(f)}</b> `+bt('aliados','Aplicar nos aliados marcados')+' '+bt('encerrar','Encerrar'));
  if(tem(f,'Serenata de Amor'))L.push(ck('serenata','Serenata de Amor: só a pessoa amada, bônus em dobro',f.brdSerenata))}
 if(algum(f,'Artista Completo','Profissional do Sexo'))L.push(ck('meio','Metade do PM enquanto inspirado (desmarque para custos que não são de bardo)',f.brdMeio!==false));
 const musicas=Object.keys(A).filter(k=>A[k].m&&tem(f,k));
 if(musicas.length){if(tem(f,'Pout-Pourri'))L.push(ck('pout','Pout-Pourri: duas músicas (+2 PM na primeira; use a segunda sem marcar)'));if(tem(f,'Discípulo de Canora'))L.push(ck('voz','Sem instrumento (+1 PM)'))}
 for(const [nome,a] of Object.entries(A)){if(!tem(f,nome))continue;let h='';
  if(a.mais){const de=a.de||1,max=Math.max(0,a.mais(f));h+=sel(chave(nome,'x'),Array.from({length:Math.floor(max/de)+1},(_,i)=>[i*de,(a.pm+i*de)+' PM']),op[chave(nome,'x')]||0,'PM de '+nome)+' '}
  if(a.num)h+=`<label>${esc(a.num)} <input type="number" min="0" style="width:56px" data-brds="${esc(chave(nome,'n'))}" value="${esc(op[chave(nome,'n')]||'')}"></label> `;
  h+=bt('usar:'+nome,nome+(a.mais?'':` (${a.pm} PM)`));
  for(const [k,rot,c,req] of a.opc||[])if(tem(f,req))h+=' '+ck(chave(nome,k),`${rot} (+${c} PM)`);L.push(h)}
 if(tem(f,'Golpe Mágico'))L.push(bt('golpe',`Golpe Mágico: acertei (+2 PM temp., ${num((f.tabp||{})['cena|brdGolpe'])}/${n})`));
 if(tem(f,'Lembrete Mortal'))L.push(bt('lembrete',`Lembrete Mortal: recuperar ${circ(f)} PM`));
 if(tem(f,'Triunfo do Amor'))L.push('Triunfo do Amor (conquistas): '+sel('amor',[[0,'0'],[1,'1'],[2,'2']],num(f.brdAmor),'Conquistas'));
 if(tem(f,'Ginga'))L.push(bt('ginga',ginga(f)?'Ginga ativa (moveu 6 m)':'Movi 6 m ou mais (Ginga)',ginga(f)));
 if(tem(f,'Música: Jogo da Morte (Antigo)'))L.push(f.brdMorte?`Jogo da Morte: +${f.brdMorte} Defesa, +${2*f.brdMorte} dano `+bt('morte:hit','Acertei')+' '+bt('morte:err','Errei')+' '+bt('morte:fim','Parar'):bt('morte:on','Jogo da Morte (1 PM)'));
 if(tem(f,'Cadência Magimarcial')){const m=maxC(f,D);
  L.push(`Cargas arcanas ${cargas(f,'a')}/${m} `+bt('c:a:1','+ lancei magia')+' '+bt('c:a:-1','− gastar')+`<br>Cargas marciais ${cargas(f,'m')}/${m} `+bt('c:m:1','+ agredi')+' '+bt('c:m:-1','− gastar')+
   (magificado(f)?' <b>Magificação ativa</b>':''));
  if(tem(f,'Crescendo Vitorioso'))L.push(bt('crescendo','Início do combate: +1 de cada carga'));
  if(tem(f,'Arte Sublime'))L.push(ck('sublime','Arte Sublime: gastar carga extra e dobrar'));
  if(tem(f,'Dança Defensiva'))L.push(bt('rddanca',`Dança Defensiva: RD ${10*dobra(f)} contra este dano`))}
 if((f.ef||[]).some(e=>e.rod)&&!(typeof BRB=='object'&&/data-brb="turno"/.test(BRB.html(f))))L.push(bt('turno','Novo turno (encerra efeitos de 1 rodada)'));
 const vg=vagas(f);
 if(vg.length||focou(f)){L.push('Escolas do bardo: '+Array.from({length:nEsc(f)},(_,i)=>sel('esc:'+i,[['','escola…'],...Object.entries(ESC)],(f.brdEsc||[])[i]||'','Escola '+(i+1))).join(' '));
  if(escolas(f).filter(Boolean).length)for(const v of vg)L.push(v[1]+': '+sel('mag:'+v[0],[['','escolha a magia…'],...opcoes(f,v).map(m=>[m.n,m.ci+'º '+m.n])],(f.mag||[]).find(m=>m.pex=='Bardo '+v[0])?.n||'',v[1]))}
 return L.map(x=>`<p class="dica">${x}</p>`).join('')}
if(typeof PEXT=='object'){const h0=PEXT.html;PEXT.html=f=>h0(f)+html(f)}

document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#v-fichas [data-brds]'),f=s&&cur();if(!f)return;const k=s.dataset.brds;
 if(k=='serenata'){f.brdSerenata=s.checked;return fim(f)}if(k=='meio'){f.brdMeio=s.checked;return fim(f)}
 if(k=='amor'){f.brdAmor=+s.value;return fim(f)}
 if(k.startsWith('esc:')){(f.brdEsc=f.brdEsc||[])[+k.slice(4)]=s.value;return fim(f)}
 if(k.startsWith('mag:'))return poeMagia(f,s.value,'Bardo '+k.slice(4));
 op[k]=s.type=='checkbox'?s.checked:s.value;if(k=='sublime')fim(f)});
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-brd]'),f=b&&cur();if(!f)return;const [a,...r]=b.dataset.brd.split(':'),x=r.join(':');
 if(a=='usar')usar(f,x);else if(a=='inspirar')inspirar(f);else if(a=='encerrar')encerrar(f);else if(a=='aliados')aliados(f);
 else if(a=='golpe')golpe(f);else if(a=='lembrete')lembrete(f);else if(a=='ginga')gingar(f);else if(a=='morte')morte(f,x);else if(a=='c')carga(f,r[0],+r[1]);
 else if(a=='crescendo'){carga(f,'a',1);carga(f,'m',1)}else if(a=='rddanca')rdDanca(f);else if(a=='turno'){BRB.novoTurno(f);fim(f)}});
document.addEventListener('arton:cena',()=>{try{for(const f of FX.fichas){if(f._nv&&!vtFichaEd(f))continue;delete f.brdC;delete f.brdMorte;f.ef=(f.ef||[]).filter(e=>!/^brd/.test(e.pex||''))}save()}catch(e){}});

return {nv,circ,inspJ,bonusInsp,inspirado,cdMais,cargas,magificado,ginga,leve,passo,passoNv,html,usar,A};
})();
