/* Automação do Cultivador (Mitos de Arton). Usa o motor de mitos-racas.js. As cargas de chi ficam em f.mqC.chi. */
(function(){
'use strict';
if(!window.MITOSR)return;
const {ACOES,achar,passivo}=MITOSR,K='Cultivador';
const nc=f=>paNivel(f,'cultivador'),sab=f=>num(derive(f).atr.sab);
const tc=(f,n)=>!!achar(f,K,n);
const CL={esp:'Clã da Espada',lam:'Clã da Lâmina',pro:'Clã da Proteção',dem:'Clã do Demônio',ven:'Clã do Veneno'};
const prin=(f,k)=>tc(f,CL[k]);                    /* clã principal */
const cla=(f,k)=>prin(f,k)||(tc(f,'Clã Menor')&&f.cuMenor==k);
const tec=(f,k)=>prin(f,k)&&!tc(f,'Foco Meditativo');
const circ=f=>(nc(f)>=14?4:nc(f)>=10?3:nc(f)>=6?2:1)+(tc(f,'Dragão de Jade')?1:0);
const chi=f=>Math.max(0,num((f.mqC||{}).chi)),setc=(f,k,v)=>{(f.mqC=f.mqC||{})[k]=Math.max(0,v)};
const liga=(f,k)=>(f.ef||[]).some(e=>e.pex=='cu:'+k&&e.on);
const tormCla=f=>cla(f,'dem')&&!f.cuTormJa?1+(nc(f)>=7?1:0)+(nc(f)>=14?1:0):0;   /* poderes que o clã dá (1, 7º, 14º), contados mesmo sem estar na ficha */
const torm=f=>(f.pod||[]).filter(p=>p.s=='Tormenta'&&p.on!==false).length+tormCla(f)+(liga(f,'fdem')?Math.floor(sab(f)/2):0);
const cha=f=>(tc(f,'Alinhar os Chacras')||tc(f,'Chacra do Espírito'))?sab(f):0;   /* Sab na cura e no dano das habilidades */
const cdC=(f,D)=>10+D.meio+D.atr.sab+(PEXT.cdExtra?PEXT.cdExtra(f,D):0);
const dai=f=>tc(f,'Daisho Celestial');   /* katana e wakizashi contam como jian e katana */
const kat=f=>itens(f,new RegExp('katana'+(dai(f)?'|wakizashi':'')+(tc(f,'Kyudo')?'|arco':''),'i'));
const jians=f=>itens(f,dai(f)?/jian|katana|wakizashi/i:/jian/i);
const itens=(f,re)=>(f.inv||[]).filter(i=>i.tipo=='arma'&&re.test(i.n));
const armaSel=f=>(f.inv||[]).find(i=>i.id==f.cuArma)||kat(f)[0]||jians(f)[0]||(f.inv||[]).find(i=>i.tipo=='arma'&&i.eq);
const uso=(n,pm,txt,o)=>ACOES.push([K,n,{pm,txt:typeof txt=='function'?txt:()=>txt,...o}]);
const lem=(n,txt)=>uso(n,0,txt,{rot:'lembrete'});
const roda=(q,d)=>{let t=0;for(let i=0;i<q;i++)t+=dR(d);return t};
const pergunta=(t,max)=>Math.max(0,Math.min(Math.floor(num(prompt(t+' (máx. '+max+'):'))),max));

/* uso que gasta chi e/ou PM */
function U(n,rot,ch,pm,txt,o={}){uso(n,pm,txt,{rot,req:f=>(ch&&chi(f)<ch&&`Precisa de ${ch} carga(s) de chi`)||(o.req&&o.req(f)),cura:o.cura,ganho:f=>{if(ch)setc(f,'chi',chi(f)-ch);return (ch?` · −${ch} chi (restam ${chi(f)})`:'')+(o.g?o.g(f):'')}})}
/* uso com quantidade de chi à escolha */
function UN(n,rot,max,txt,o={}){uso(n,0,txt,{rot,req:f=>chi(f)<1&&'Sem cargas de chi',ganho:f=>{const q=pergunta(rot+': quantas cargas de chi?',Math.min(chi(f),max(f)));if(!q)return ' · nada gasto';
 setc(f,'chi',chi(f)-q);return ` · ${q} chi: ${o.f(f,q)} (restam ${chi(f)})`}})}
/* liga/desliga (clicar de novo encerra sem custo) */
const POST=['garca','viber','louva','macaco','tigre'];
function L(n,rot,ch,pm,k,efs,txt,o={}){const cc=f=>typeof ch=='function'?ch(f):ch;
 uso(n,0,txt,{rot,req:f=>!liga(f,k)&&((cc(f)&&chi(f)<cc(f)&&`Precisa de ${cc(f)} carga(s) de chi`)||(o.req&&o.req(f))),ganho:f=>{
 if(liga(f,k)){f.ef=f.ef.filter(e=>e.pex!='cu:'+k);return ' · encerrado'+(o.fim?o.fim(f):'')}
 const c=cc(f),m=typeof pm=='function'?pm(f):pm;
 if(m&&mcCusto(f,{n,cpm:m})===false)return ' · sem PM';
 if(c)setc(f,'chi',chi(f)-c);
 f.ef=f.ef||[];if(POST.includes(k)&&!tc(f,'Dragão Guerreiro'))f.ef=f.ef.filter(e=>!POST.some(p=>e.pex=='cu:'+p));
 f.ef.push({n,alvo:'cu',v:0,esc:'all',on:true,cena:true,pex:'cu:'+k});
 for(const [alvo,v,esc] of (efs?efs(f):[]))f.ef.push({n,alvo,v,esc:esc||'all',on:true,cena:true,pex:'cu:'+k});
 if(o.depois)o.depois(f);
 return `${c?` · −${c} chi`:''}${m?` · −${m} PM`:''} · ligado`}})}

/* ---------- passivos ---------- */
passivo(K,'Magias',(f,atr)=>({pm:atr.sab}));
passivo(K,'Reestruturação Corporal',(f,atr)=>({pv:atr.sab,pm:nc(f)}));
passivo(K,'Arte da Guerra',(f,atr)=>({'sk:guer':atr.sab}));
passivo(K,'Seis Reinos',(f,atr)=>Object.fromEntries((f.cuReinos||[]).slice(0,circ(f)).filter(Boolean).map(k=>['sk:'+k,atr.sab])));
passivo(K,'Imortal',()=>Object.fromEntries((f.cuImo||[]).slice(0,3).filter(Boolean).map(k=>['atr:'+k,1])));
passivo(K,'Clã da Proteção',(f,atr)=>{if(nc(f)<1)return{};const it=f.inv||[],arm=it.find(i=>i.eq&&i.tipo=='armadura'),esc=it.some(i=>i.eq&&i.tipo=='escudo');
 const ok=!esc&&(!arm||(arm.pesada?tc(f,'Proteção Celestial'):nc(f)>=14));return ok?{def:atr.sab,res:atr.sab}:{}});
passivo(K,'Proteção Celestial',()=>({}));

/* efeitos que dependem do clã, das armas e do nível: sincronizados na ficha (pex cu:auto) */
/* Alquimia Ancestral: Sabedoria como atributo-chave de Ofício (alquimista); ao perder o poder, devolve o atributo de antes */
function alquimia(f){const P=f.per||{},id=Object.keys(P).find(i=>P[i].custom&&/alquimist/i.test(P[i].n||''));
 if(tc(f,'Alquimia Ancestral')){if(id&&P[id].at!='sab'){f.cuAlq={id,at:P[id].at||P[id].at0||'int'};P[id].at='sab'}}
 else if(f.cuAlq){const s=P[f.cuAlq.id];if(s&&s.at=='sab')s.at=f.cuAlq.at;delete f.cuAlq}}
/* proficiências: katana e jian (o motor só tem a marca de armas exóticas em geral) e armadura pesada da Proteção Celestial */
function marca(f){f.prof=f.prof||{armas:[],arm:[]};f.prof.armas=f.prof.armas||[];f.prof.arm=f.prof.arm||[];
 if((cla(f,'esp')||cla(f,'lam'))&&!f.prof.armas.includes('exotica'))f.prof.armas.push('exotica');
 if(tc(f,'Proteção Celestial')&&!f.prof.arm.includes('pes'))f.prof.arm.push('pes')}
function sync(f){if(!(f.pod||[]).some(p=>p.s==K)){if(f.cuAlq)alquimia(f);return}alquimia(f);marca(f);const L=[];
 if(cla(f,'esp'))for(const w of kat(f)){L.push(['passo',1,'i:'+w.id]);if(nc(f)>=7){const b=nc(f)>=14?5:2;L.push(['atk',b,'i:'+w.id],['dano',b,'i:'+w.id])}}
 if(cla(f,'lam'))for(const w of jians(f))L.push(['passo',nc(f)>=14?3:nc(f)>=7?2:1,'i:'+w.id]);
 const sig=JSON.stringify(L);if(f.cuSig===sig&&(f.ef||[]).some(e=>e.pex=='cu:auto')==(L.length>0))return;
 f.ef=(f.ef||[]).filter(e=>e.pex!='cu:auto');f.cuSig=sig;
 for(const [alvo,v,esc] of L)f.ef.push({n:'Cultivador (clã)',alvo,v,esc,on:true,pex:'cu:auto'})}

/* ---------- chi ---------- */
uso('Cultivação',0,f=>{const g=Math.min(sab(f),2*nc(f))+(cla(f,'dem')?torm(f):0);return `meditar ao descansar: ${g} carga(s) de chi (Sab até o dobro do nível${cla(f,'dem')?', mais 1 por poder da Tormenta':''})`},
 {rot:'meditar (zera e recarrega o chi)',ganho:f=>{const g=Math.min(sab(f),2*nc(f))+(cla(f,'dem')?torm(f):0);setc(f,'chi',g);return ` · chi ${g}`}});
uso('Cultivação',0,f=>{const t=[];if(cla(f,'esp'))t.push('acertar ataque com a katana (1/rodada)');if(cla(f,'lam'))t.push('acertar dois ataques com as lâminas no turno (1/rodada)');
 if(cla(f,'pro'))t.push('passar em resistência ou inimigo errar ataque contra você (1/rodada)');if(cla(f,'dem'))t.push('usar poder da Tormenta que gaste PM (1/rodada)');if(cla(f,'ven'))t.push('criatura falhar em resistência ou perder vida para seu veneno (1/rodada)');
 return 'restaurar chi: '+(t.join('; ')||'escolha o clã')},{rot:'restaurar chi (+1)',ganho:f=>{setc(f,'chi',chi(f)+1);return ` · chi ${chi(f)}`}});
uso('Conversão Espiritual',0,'ação completa: PM → chi',{rot:'PM → chi',ganho:f=>{const n=pergunta('PM a gastar (2 PM = 1 chi)',2*sab(f));
 if(!n||mcCusto(f,{n:'Conversão Espiritual',cpm:n})===false)return ' · nada gasto';const g=Math.floor(n/2);setc(f,'chi',chi(f)+g);return ` · −${n} PM, +${g} chi (${chi(f)})`}});
UN('Conversão Yang','chi → PM',f=>chi(f),'ação completa: 2 PM por carga',{f:(f,q)=>{const D=derive(f);f.pm.v=Math.min(D.pmMax,num(f.pm.v)+2*q);return `+${2*q} PM`}});
UN('Meditação Curativa','chi → PV',f=>chi(f),'ação completa: 3d6+3 PV por carga',{f:(f,q)=>{let t=cha(f);for(let i=0;i<q;i++)t+=roda(3,6)+3;const D=derive(f);f.pv.v=Math.min(D.pvMax,num(f.pv.v)+t);return `+${t} PV`}});
U('Meditação Etérea','etéreo (5 PM)',0,5,'Meditação Curativa: etéreo como Forma Etérea; +1 chi para manter (fascinado, cura acelerada 10)');
UN('Alma Paciente','chi → cura (alvo curto)',f=>circ(f),'cada carga: 2 PM ou 3d6+3 PV em alvo em alcance curto',{f:(f,q)=>{const pv=prompt('1 = PV, 2 = PM','1')!='2';if(!pv)return `${2*q} PM ao alvo`;let t=cha(f);for(let i=0;i<q;i++)t+=roda(3,6)+3;return `${t} PV ao alvo`}});
UN('Casco do Espírito','chi → RD',f=>circ(f),'reação ao sofrer dano: −10 por carga',{f:(f,q)=>`dano recebido −${10*q}`});
UN('Chacra da Mente','chi → CD da magia',f=>circ(f),'ao lançar magia: +1 na CD ou no limite de PM por carga',{f:(f,q)=>`+${q} na CD ou no limite de PM`});
UN('Magia Moldada','chi → poupar criaturas',f=>circ(f),'magia em área: 1 carga por criatura poupada',{f:(f,q)=>`${q} criatura(s) não afetadas`});
UN('Atacar a Alma','chi → ignora RD',f=>nc(f),'dano de essência: cada carga ignora 10 de RD',{f:(f,q)=>`ignora ${10*q} de RD`});

/* ---------- Técnicas de Cultivo (só do clã principal, sem Foco Meditativo) ---------- */
L('Clã da Espada','Técnica: +dados de eletricidade (1 chi)',1,0,'tec',f=>torm(f)&&tc(f,'Ronin')?[['dano',torm(f),'i:'+((itens(f,/katana/i)[0]||{}).id)]]:[],
 f=>`katana: +${circ(f)*(liga(f,'celeste')?2:1)}d${liga(f,'tigre')?8:6} de eletricidade por 1 rodada${tc(f,'Ronin')?` · Ronin: +${torm(f)} no dano, pode virar ácido`:''}`,{req:f=>!tec(f,'esp')&&'Requer o Clã da Espada como clã principal'});
L('Clã da Lâmina','Técnica: +ataque e dano (1 chi)',1,0,'tec',f=>{const v=circ(f),o=[['atk',v],['dano',v]];if(tc(f,'Taiji Quan')&&tc(f,'Clã da Proteção'))o.push(['def',v],['res',v]);return o},
 f=>`+${circ(f)} nos ataques e no dano por 1 rodada${tc(f,'Taiji Quan')?' (e na Defesa e resistências)':''}`,{req:f=>!tec(f,'lam')&&'Requer o Clã da Lâmina como clã principal'});
L('Clã da Proteção','Técnica: dois dados (1 chi)',1,0,'tec',f=>tc(f,'Quitina Akumushi')?[['rd',circ(f)]]:[],
 f=>`resistências e resistir a manobras: role dois dados e use o melhor, por 1 rodada${tc(f,'Taiji Quan')?' (também nos ataques)':''}${tc(f,'Quitina Akumushi')?` · RD ${circ(f)}`:''}`,{req:f=>!tec(f,'pro')&&'Requer o Clã da Proteção como clã principal'});
U('Clã do Demônio','Técnica: curar (1 chi)',1,0,f=>`recupera ${2*torm(f)}${tc(f,'Ronin')&&tc(f,'Clã da Espada')?` +${circ(f)}d6`:''} PV (1/rodada)`,
 {req:f=>!tec(f,'dem')&&'Requer o Clã do Demônio como clã principal',cura:f=>2*torm(f)+(tc(f,'Ronin')&&cla(f,'esp')?roda(circ(f),6):0)});
U('Clã do Veneno','Técnica: perda de vida (1 chi)',1,0,f=>{const q=circ(f),t=roda(q,12);return `próximo ataque com arma de arremesso, leve ou ágil: alvo perde ${q}d12 = ${t} PV`},{req:f=>!tec(f,'ven')&&'Requer o Clã do Veneno como clã principal'});
XD.add((f,w)=>{if(!liga(f,'tec')||!tec(f,'esp'))return[];if(!kat(f).some(i=>i.id==w.id))return[];
 return [{d:circ(f)*(liga(f,'celeste')?2:1)+'d'+(liga(f,'tigre')?8:6),t:'eletricidade',n:'Técnica de Cultivo',mult:false}]});
uso('Clã da Proteção',2,'7º nível, 1/rodada: redireciona para você um efeito de dano que atinja criatura em alcance curto',{rot:'redirecionar (2 PM)',req:f=>nc(f)<7&&'Requer 7º nível'});
L('Onimusha','contra tormenta/abissal/Aharadak',0,0,'oni',f=>[['atk',circ(f)],['dano',circ(f)]],f=>`+${circ(f)} no ataque e no dano contra criaturas da Tormenta, abissais e cultistas de Aharadak`);

/* ---------- armas de chi (armas naturais) ---------- */
L('Agulhas de Chi','criar agulha (1 chi)',1,0,'agulha',null,'agulha 1d12, crítico x2, perfuração, arremesso leve, alcance curto, até o fim da cena',{req:f=>!tec(f,'ven')&&!cla(f,'ven')&&'Requer o Clã do Veneno'});
L('Condensar Chi','lâmina de chi (5 PM)',0,5,'cond',null,'1d12, crítico 19/x3, essência; ilumina como tocha; afetada pelas habilidades dos clãs da espada e da lâmina');
L('Refinar Chi','refinar (2 chi)',2,0,'ref',null,'+2 no ataque e no dano da lâmina de chi e usa Sabedoria no lugar de Força/Destreza',{req:f=>!liga(f,'cond')&&'Ligue Condensar Chi antes'});
L('Chi Demoníaco','corromper (2 chi)',2,0,'cdem',null,f=>`lâmina de chi vira ácido (matéria vermelha) e +${torm(f)} de dano (1 por poder da Tormenta)`,{req:f=>!liga(f,'cond')&&'Ligue Condensar Chi antes'});
const n0=PEXT.naturais;PEXT.naturais=f=>{sync(f);const L=[...n0(f)];
 if(liga(f,'agulha'))L.push({id:'pexcu-ag',n:'Agulha de Chi',dano:'1d12',tdano:'Perfuração',critA:20,critM:2,atq:'pont',datr:'',alc:'Curto',nat:true,bd:cha(f)});
 if(liga(f,'cond')){const r=liga(f,'ref');L.push({id:'pexcu-lc',n:'Lâmina de chi',dano:'1d12',tdano:liga(f,'cdem')?'Ácido':'Essência',critA:19,critM:3,atq:'luta',datr:r?'sab':'for',aatr:r?'sab':'',alc:'—',nat:true,
  ba:r?2:0,bd:(r?2:0)+(liga(f,'cdem')?torm(f):0)+cha(f)})}
 return L};

/* ---------- posturas ---------- */
const custoP=k=>f=>f.cuDG==k?0:2;
L('Postura da Garça','assumir (2 chi)',custoP('garca'),0,'garca',f=>[['desl',cla(f,'lam')?6:3]],f=>`deslocamento +${cla(f,'lam')?6:3}m, alcance natural +${cla(f,'lam')?3:1.5}m${cla(f,'lam')?', metade do dano de queda, imune a terreno difícil':''}`);
L('Postura da Víbora','assumir (2 chi)',custoP('viber'),0,'viber',f=>[['crit',nc(f)>=14?2:1]],f=>`ataques causam perfuração (exceto impacto), margem de ameaça +${nc(f)>=14?2:1}${cla(f,'ven')?'; dobra todas as instâncias do veneno das Agulhas de Chi':''}`);
L('Postura do Louva-Deus','assumir (2 chi)',custoP('louva'),0,'louva',null,f=>`+${circ(f)+(cla(f,'dem')?Math.floor(torm(f)/2):0)} em testes de manobra; reação (3 PM): ataque quando o oponente errar ou falhar em manobra`);
L('Postura do Macaco','assumir (2 chi)',custoP('macaco'),0,'macaco',f=>{const o=[['sk:acro',circ(f)],['sk:atle',circ(f)]];if(cla(f,'pro'))o.push(['sk:refl',circ(f)]);return o},f=>`+${circ(f)} em Acrobacia e Atletismo${cla(f,'pro')?' e Reflexos; +2 na Defesa ao fintar':''}; finta com Acrobacia (ação de movimento)`);
L('Postura do Tigre','assumir (2 chi)',custoP('tigre'),0,'tigre',f=>{const a=armaSel(f);return a?[['passo',1,'i:'+a.id]]:[['passo',1]]},f=>`dano de ${(armaSel(f)||{n:'uma arma empunhada'}).n} sobe um passo${cla(f,'esp')?'; dados da Técnica sobem uma categoria (d8)':''}`);
uso('Postura do Louva-Deus',3,f=>{const a=armaSel(f),w=a&&(derive(f).atq||[]).find(x=>x.id==a.id);return `reação: ataque quando o oponente errar corpo a corpo ou falhar em manobra (1/rodada)${w?` · ${a.n}: ataque +${w.bAtq}, dano ${w.danoF}`:''}`},{rot:'reação (3 PM)',req:f=>!liga(f,'louva')&&'Postura não assumida'});
lem('Dragão Guerreiro','uma postura do seu clã sem custo; duas posturas juntas numa ação de movimento (escolha no cartão)');

/* ---------- combate com clã ---------- */
L('Wushu','sustentado (chi + 3 PM)',f=>nc(f)>=14?2:1,3,'wu',f=>{const m=nc(f)>=14?2:1;return [['desl',3*m],['def',2*m],['atk',2*m],['sk:refl',2*m]]},f=>nc(f)>=14?'bônus dobrados (14º nível): +6m, +4 Defesa, ataque e Reflexos':'+3m de deslocamento, +2 Defesa, ataque e Reflexos',{req:f=>!cla(f,'lam')&&'Requer o Clã da Lâmina'});
uso('Voo da Andorinha',2,'1/rodada: ataque adicional com as jians sob Wushu',{rot:'ataque extra (2 PM)',req:f=>!liga(f,'wu')&&'Requer Wushu ligado'});
U('Arma Graciosa','arma ataca à distância (1 chi)',1,0,'1/rodada: a katana ou jian voa e ataca criatura em alcance curto');
L('Arma Voadora','subir na arma (2 chi)',2,0,'voa',f=>[['desl',12]],'voo 12m sustentado; não ataca; ao encerrar, arremessa a arma (como Arma Graciosa)',{req:f=>(!tc(f,'Arma Graciosa')&&'Requer Arma Graciosa')||(nc(f)<8&&'Requer 8º nível'),fim:f=>{const a=armaSel(f),w=a&&(derive(f).atq||[]).find(x=>x.id==a.id);return ` · arremessa ${a?a.n:'a arma'} em alcance curto${w?`: ataque +${w.bAtq}, dano ${w.danoF}`:''}`}});
U('Arma Celestial','Arma de Jade livre (1 chi)',1,0,'Arma de Jade com execução livre');
L('Forma Celestial','kami (3 chi + 7 PM)',3,7,'celeste',()=>[['resc:magia',5]],f=>`resistência a magia +5, magias custam −1 PM, Técnica de Cultivo com dados dobrados`,{req:f=>!cla(f,'esp')&&'Requer o Clã da Espada'});
L('Forma Demoníaca','akumushi (3 chi + 7 PM)',3,7,'fdem',null,f=>`+${Math.floor(sab(f)/2)} poderes da Tormenta; ${5*(torm(f)+Math.floor(sab(f)/2))} PV temporários`,{req:f=>!cla(f,'dem')&&'Requer o Clã do Demônio',depois:f=>{f.pv.t=Math.max(num(f.pv.t),5*torm(f))}});
L('Montanha de Hanuman','fortaleza (6 chi + 15 PM)',6,15,'montanha',()=>[['rd',50]],f=>`dano sofrido −50 (após outras reduções); soma Sab (${sab(f)}) na cura recebida`);
L('Pilar de Vishnu','pilar de luz (3 chi + 7 PM)',3,7,'pilar',null,f=>`imóvel; aliados em 9m: +${sab(f)} na Defesa e resistências, ${sab(f)+nc(f)} PV temporários; quem começa o turno a 6m recupera 3d6 PV`);
L('Dança das Andorinhas','bambuzal (3 chi + 7 PM)',3,7,'danca',()=>[['desl',6]],'cubo de 30m: +6m de deslocamento e camuflagem total');
L('Circulação dos Chacras','1/dia (2 chi)',2,0,'circ',()=>['for','des','con','int','sab','car'].map(a=>['atr:'+a,1]),'+1 em todos os atributos até o fim do dia (sem PV, PM ou perícias extras); 1 hora de meditação');
U('Jigoku','fenda (6 chi + 15 PM)',6,15,(f,D)=>`arpões agarram criatura em alcance curto (Fortitude CD ${cdC(f,D)}); repete no próximo turno; falhar de novo a mata`);
U('Cortes Mortais de Kartikeya','sequência (6 chi + 15 PM)',6,15,'ação completa: ataque; a cada acerto gasta +2 chi e ataca de novo com a outra lâmina, até errar, acabar o chi ou matar');
uso('Roda dos Oito Caminhos',15,'1/cena: roda com 8 cargas',{rot:'invocar (6 chi + 15 PM)',req:f=>chi(f)<6&&'Precisa de 6 cargas de chi',ganho:f=>{setc(f,'chi',chi(f)-6);setc(f,'roda',8);return ` · −6 chi · roda 8/8`}});
const maxD=f=>{const k=kat(f)[0];if(!k)return 'sem katana no inventário';const w=((derive(f).atq)||[]).find(x=>x.id==k.id),t=String((w&&(w.danoF||w.dano))||k.dano||'');
 if(!t)return 'dano da katana: veja a ficha';const v=(t.replace(/(\d+)d(\d+)/g,(m,a,b)=>a*b).match(/[+-]?\s*\d+/g)||[]).reduce((x,y)=>x+num(y.replace(/\s/g,'')),0);return `dano máximo da ${k.n}: ${v}`};
uso('Roda dos Oito Caminhos',0,f=>`ao causar dano com a katana: ${maxD(f)} (sem rolar), ou o dano mundano sofrido vira 0 · roda ${num((f.mqC||{}).roda)}/8`,{rot:'usar roda (1 carga + 3 chi)',req:f=>num((f.mqC||{}).roda)<1?'Sem cargas na roda':chi(f)<3&&'Precisa de 3 cargas de chi',ganho:f=>{setc(f,'roda',num(f.mqC.roda)-1);setc(f,'chi',chi(f)-3);return ` · −3 chi`}});

/* ---------- dano ---------- */
uso('Lâminas dos Nove Céus',0,'ação completa',{rot:'lâminas (PM)',ganho:f=>{const n=pergunta('PM a gastar (1 lâmina por PM)',sab(f));if(!n||mcCusto(f,{n:'Lâminas dos Nove Céus',cpm:n})===false)return ' · nada gasto';
 let t=cha(f);for(let i=0;i<n;i++)t+=dR(10)+2;return ` · ${n} lâmina(s): ${t} de essência (Reflexos CD ${cdC(f,derive(f))} reduz à metade)`}});
uso('Canalizar Energia Neutra',0,'ação padrão: cone 6m ou linha 12m (+3m por círculo além do 1º)',{rot:'energia (PM)',ganho:f=>{const n=pergunta('PM a gastar (1d'+(tc(f,'Canalizar o Vazio')?8:6)+' por PM)',derive(f).pmMax);if(!n||mcCusto(f,{n:'Canalizar Energia Neutra',cpm:n})===false)return ' · nada gasto';
 const t=roda(n,tc(f,'Canalizar o Vazio')?8:6)+cha(f);return ` · ${n} PM: ${t} de essência (Reflexos CD ${cdC(f,derive(f))} reduz à metade) · área +${3*(circ(f)-1)}m`}});
uso('Mil Pétalas de Cerejeira',7,(f,D)=>{const q=sab(f),t=roda(q,10);return `esfera 12m, terreno difícil; por turno: ${q}d10 = ${t} de corte (Reflexos CD ${cdC(f,D)} reduz à metade)`},{rot:'pétalas (3 chi + 7 PM)',req:f=>chi(f)<3&&'Precisa de 3 cargas de chi',ganho:f=>{setc(f,'chi',chi(f)-3);return ' · −3 chi'}});
uso('Névoa de Dhanvantari',15,f=>`nuvem de 15m em alcance médio; por rodada: 8d12 = ${roda(8,12)} perdidos, e enjoado (4d12 = ${roda(4,12)})`,{rot:'nuvem (6 chi + 15 PM)',req:f=>chi(f)<6&&'Precisa de 6 cargas de chi',ganho:f=>{setc(f,'chi',chi(f)-6);return ' · −6 chi'}});
uso('Sangue Peçonhento',0,f=>`atacante corpo a corpo perde ${circ(f)}d12 = ${roda(circ(f),12)} PV (1/rodada)`,{rot:'perda de vida'});
U('Peste Rubra','soma Sab no veneno (2 chi)',2,0,f=>`soma ${sab(f)} na próxima perda de vida de veneno inoculado por você`);
const mand=(n,rot,fn)=>uso(n,0,'explodir a mandala',{rot,ganho:f=>{const q=pergunta('Mandalas no alvo',20);return q?` · ${fn(f,q)}`:' · nada'}});
mand('Mandala: Jigokuraku','explodir',(f,q)=>`${q}d12 = ${roda(q,12)} de luz ou trevas no alvo; adjacentes abalados (trevas) ou ofuscados (luz), Fortitude CD ${cdC(f,derive(f))+(tc(f,'Mestre das Mandalas')?Math.floor(nc(f)/2):0)}`);
mand('Mandala: Reino Deva','explodir',(f,q)=>{const t=roda(q,12);return `alvo perde ${q}d12 = ${t} PV (Fortitude reduz à metade); você recupera o que ele perder`});
mand('Mandala: Reino Mortal','explodir',(f,q)=>`alvo desprevenido por ${q} rodada(s); passivo: −${q} em perícias e Defesa (Vontade remove uma mandala)`);
mand('Mandala: Reino Bestial','explodir',(f,q)=>`alvo surdo por ${q} rodada(s) (Vontade evita)`);

/* ---------- Clã do Veneno e mandalas ---------- */
uso('Clã do Veneno',0,(f,D)=>{const c=circ(f),n=nc(f),cd=10+D.meio+D.atr.sab+c+(tc(f,'Médico Imperial')?2:0);
 return `CD dos seus venenos ${cd} (Sab +${c} do círculo${tc(f,'Médico Imperial')?', +2 dos preparados':''}) · efeito dos venenos e preparados ${n>=7?'+2 (ou +1 dado; não vale para a duração)':'sem aumento (7º nível)'}${n>=14?' · preparados de PV/PM +1 por dado · ignora imunidade a veneno':''} · sem risco de se envenenar`},{rot:'CD e efeito dos venenos',req:f=>!cla(f,'ven')&&'Requer o Clã do Veneno'});
const cdM=(f,D)=>cdC(f,D)+(tc(f,'Mestre das Mandalas')?Math.floor(nc(f)/2):0);
const pass=(n,rot,fn)=>uso(n,0,'efeito passivo por mandala',{rot,ganho:f=>{const q=pergunta('Mandalas no alvo',20+(tc(f,'Mestre das Mandalas')?Math.floor(nc(f)/2):0));return q?` · ${fn(f,q,derive(f))}`:' · nada'}});
pass('Mandala: Jigokuraku','efeito passivo',(f,q,D)=>`${q}d6 = ${roda(q,6)} de luz ou trevas (Fortitude CD ${cdM(f,D)} reduz à metade)`);
pass('Mandala: Reino Mortal','efeito passivo',(f,q,D)=>`alvo −${q} em perícias e Defesa (Vontade CD ${cdM(f,D)} remove uma mandala)`);
pass('Mandala: Reino Bestial','efeito passivo',(f,q,D)=>`alvo em condição ruim para lançar magias, ou terrível se falhar em Vontade (CD ${cdM(f,D)}); explodir: surdo por ${q} rodada(s)`);

/* ---------- magias conhecidas (divinas das 3 escolas; Cultivar Aprendizado libera arcanas) ---------- */
const ESC={'Abjuração':'abj','Adivinhação':'adv','Convocação':'con','Encantamento':'enc','Evocação':'evo','Ilusão':'ilu','Necromancia':'nec','Transmutação':'tra'};
const escolas=f=>{const L=(f.pod||[]).filter(p=>p.s==K&&p.on!==false&&p.n.startsWith('Escola de magia (Cultivador): ')).map(p=>ESC[p.n.split(': ')[1]]).filter(Boolean);
 if(tc(f,'Foco Meditativo')&&ESC[f.cuFoco])L.push(ESC[f.cuFoco]);return L};
const nAprend=f=>2*(f.pod||[]).filter(p=>p.s==K&&p.n=='Cultivar Aprendizado'&&p.on!==false).length;
const nMag=f=>tc(f,'Magias')?2+Math.floor(nc(f)/2):0;
const opcoes=(f,arc)=>(CATALOGO.mag||[]).filter(m=>escolas(f).includes(m.es)&&+m.ci<=circ(f)&&(arc||m.t=='div')).sort((a,b)=>a.ci-b.ci||a.n.localeCompare(b.n));
function poeMagia(f,nome,pex){f.mag=(f.mag||[]).filter(m=>m.pex!=pex);const m=nome&&(CATALOGO.mag||[]).find(x=>x.n==nome);
 if(m&&!f.mag.some(x=>x.n==m.n))f.mag.push({...JSON.parse(JSON.stringify(m)),id:uid(),pex});save();renderFichas()}

/* ---------- lembretes ---------- */
lem('Clã Menor','segundo clã sem a Técnica de Cultivo (escolha no cartão; efeitos, passos e Restaurar Chi já valem)');
lem('Foco Meditativo','sem Técnica de Cultivo; uma escola de magia a mais');
lem('Mestre das Mandalas','+metade do nível na CD das mandalas e no limite de mandalas (já soma nos botões das mandalas)');
lem('Kyudo','os efeitos do clã da Espada valem para arcos (já soma nos itens com “arco” no nome); mãos com arco contam como livres para magias');
lem('Arma Cerimonial','mãos com jians contam como livres para lançar magias');
lem('Proteção Celestial','proficiência com armadura pesada (marcada sozinha) e benefícios do Clã da Proteção com ela');
lem('Vínculo do Andarilho','Evasão Aprimorada');
lem('Espada Peçonhenta','veneno na arma: +1 passo no próximo ataque ou +1 dado de perda de vida');
lem('Mitidratismo','passou em resistência contra veneno: imune até o fim do dia; +1 chi aplica o veneno na arma');
lem('Presas Gêmeas','melhorias de uma jian valem para as duas');
lem('Presas Venenosas','veneno na jian afeta as duas; +1 chi no crítico dobra a 1ª perda de vida');
lem('Presas Rubras','Armamento Aberrante nas jians: +2 PM e 1 chi, sustentado');
lem('Taiji Quan','Técnica da Proteção vale também nos ataques; da Lâmina, na Defesa e resistências (já soma)');
lem('Quitina Akumushi','Carapaça também nas resistências; RD igual ao círculo ao usar a Técnica (soma)');
lem('Ronin','Técnica da Espada: + nº de poderes da Tormenta no dano (soma), pode virar ácido; Técnica do Demônio: +1d6 por círculo de cura (soma)');
lem('Escriba de Jade','pergaminhos e talismãs');lem('Selar os Chacras','Selo de Mana simulada: +3 PM');
lem('Daisho Celestial','katana e wakizashi contam como jian e katana (já soma: passos, bônus do 7º/14º nível e Técnica valem nas duas)');lem('Linhas de Bao Gu','arma arremessada +1 PM: linha; ação padrão para puxar (Reflexos CD Sab)');
lem('Pashupati','parceiro iniciante (veterano no 6º, mestre no 12º)');lem('Alquimia Ancestral','Sabedoria em Ofício (alquimista): já troca o atributo da perícia personalizada com “alquimista” no nome; itens alquímicos do clã ficam à mão');lem('Médico Imperial','1/rodada: item alquímico como ação livre; CD +2 (a CD já soma no botão do Clã do Veneno)');
lem('Cultivar Aprendizado','duas magias arcanas ou divinas das suas escolas');lem('Dragão de Jade','Katana Celestial; 5º círculo para habilidades e aprimoramentos (o círculo já sobe nas contas)');
lem('Contramanobra','ao resistir a manobra: 2 PM para derrubar o alvo');
lem('Alinhar os Chacras','Sab na cura e no dano das habilidades (já soma nas rolagens)');lem('Chacra do Espírito','Sab na cura e no dano das habilidades (já soma; não acumula com Alinhar os Chacras)');

/* ---------- cartão ---------- */
const x0=PEXT.html;PEXT.html=f=>{sync(f);let h=x0(f);if(!(f.pod||[]).some(p=>p.s==K))return h;
 const sel=(a,ops,v)=>`<select ${a}>${ops.map(([k,n])=>`<option value="${esc(String(k))}"${k==v?' selected':''}>${esc(String(n))}</option>`).join('')}</select>`;
 const Lx=[`<b>Chi ${chi(f)}</b> <button type="button" class="mini" data-cu="chi-">−1</button> <button type="button" class="mini" data-cu="chi+">+1</button>`];
 if(tc(f,'Clã Menor'))Lx.push(`<label>Clã Menor ${sel('data-cuf="cuMenor"',[['','—'],...Object.entries(CL).map(([k,n])=>[k,n])],f.cuMenor||'')}</label>`);
 if(tc(f,'Dragão Guerreiro'))Lx.push(`<label>Postura sem custo ${sel('data-cuf="cuDG"',[['','—'],['garca','Garça'],['viber','Víbora'],['louva','Louva-Deus'],['macaco','Macaco'],['tigre','Tigre']],f.cuDG||'')}</label>`);
 const ar=(f.inv||[]).filter(i=>i.tipo=='arma');if(tc(f,'Postura do Tigre')&&ar.length)Lx.push(`<label>Arma da Postura do Tigre ${sel('data-cuf="cuArma"',[['','(automática)'],...ar.map(i=>[i.id,i.n])],f.cuArma||'')}</label>`);
 if(cla(f,'dem'))Lx.push(`<label><input type="checkbox" data-cuf="cuTormJa"${f.cuTormJa?' checked':''}> poderes da Tormenta do clã já estão na ficha</label>`);
 if(tc(f,'Foco Meditativo'))Lx.push(`<label>Escola extra (Foco) ${sel('data-cuf="cuFoco"',[['','—'],...Object.keys(ESC).map(k=>[k,k])],f.cuFoco||'')}</label>`);
 if(tc(f,'Magias')){const nd=nMag(f),na=nAprend(f),ops=opcoes(f,false),opa=opcoes(f,true),M=f.mag||[];
  Lx.push(`<label>Arma de Jade <input type="checkbox" data-cumag="AJ"${M.some(m=>m.pex=='Cultivador AJ')?' checked':''}> na lista</label>`);
  if(!escolas(f).length)Lx.push('<i>escolha as escolas de magia para listar as magias</i>');
  else{for(let i=0;i<nd+na;i++){const o=i<nd?ops:opa,pex='Cultivador m'+i,cur=(M.find(m=>m.pex==pex)||{}).n||'';
   Lx.push(`<label>Magia ${i+1}${i>=nd?' (Aprendizado)':''} ${sel(`data-cumag="${pex}"`,[['','escolha a magia…'],...o.map(m=>[m.n,m.ci+'º '+m.n+(m.t=='arc'?' (arc.)':'')])],cur)}</label>`)}}}
 if(nc(f)>=14)for(let i=0;i<circ(f);i++)Lx.push(`<label>Seis Reinos ${i+1} ${sel(`data-cuk="r${i}"`,[['','—'],...PER.filter(p=>p[0]!='luta'&&p[0]!='pont').map(p=>[p[0],p[1]])],(f.cuReinos||[])[i]||'')}</label>`);
 if(nc(f)>=20)for(let i=0;i<3;i++)Lx.push(`<label>Imortal +1 ${sel(`data-cuk="i${i}"`,[['','—'],['for','For'],['des','Des'],['con','Con'],['int','Int'],['sab','Sab'],['car','Car']],(f.cuImo||[])[i]||'')}</label>`);
 return h+`<p class="dica">${Lx.join(' ')}</p>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-fichas [data-cu]');if(!b)return;const f=cur();if(!f)return;setc(f,'chi',chi(f)+(b.dataset.cu=='chi+'?1:-1));save();renderFichas()});
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.cumag){const f=cur();if(!f)return;if(d.cumag=='AJ')return poeMagia(f,e.target.checked?'Arma de Jade':'','Cultivador AJ');return poeMagia(f,e.target.value,d.cumag)}
 if(!d.cuf&&!d.cuk)return;const f=cur();if(!f)return;
 if(d.cuf)f[d.cuf]=e.target.type=='checkbox'?e.target.checked:e.target.value;else{const t=d.cuk[0]=='r'?'cuReinos':'cuImo',i=+d.cuk.slice(1);f[t]=f[t]||[];f[t][i]=e.target.value}
 save();renderFichas()});
})();
