/* Poderes gerais do Mitos de Arton (atual): Combate, Destino, Tormenta.
   Os quatro de Magia ficam em magia-mods.js (janela de magia).
   Já rodavam antes: Disparos Múltiplos, Firula Matadora e Um Tiro, uma Baixa (tabela-poderes.js) e Investida com Escudo (acoes-extra.js). */
(function(){
'use strict';
if(typeof PA!='object'||typeof PEXT!='object'||typeof PGER!='object')return;
const CATS=['Combate','Destino','Magia','Tormenta'];
const achar=(f,n)=>(f.pod||[]).find(p=>p.n==n&&CATS.includes(p.s)&&p.on!==false),tem=(f,n)=>!!achar(f,n);
const torm=f=>PGER.torm(f),outros=f=>Math.max(0,torm(f)-1),cada=(v,k)=>Math.floor(v/k);
const nivel=f=>f.classes.reduce((a,c)=>a+(+c.niv||0),0),D_=f=>derive(f),A=(f,k)=>num(D_(f).atr[k]);
const cd=(f,k)=>{const D=D_(f);return 10+D.meio+num(D.atr[k])+PEXT.cdExtra(f,D)};
const m=v=>String(v).replace('.',',')+' m';
const chave=n=>'mpg|'+n,ligado=(f,n)=>(f.ef||[]).some(e=>e.pex==chave(n)&&e.on);
const tira=(f,n)=>{f.ef=(f.ef||[]).filter(e=>e.pex!=chave(n))};
const poe=(f,n,L,cena=true)=>{f.ef=f.ef||[];for(const [alvo,v,esc] of L)f.ef.push({n,alvo,v,esc:esc||'all',on:true,cena,pex:chave(n)})};
const uso=(f,k)=>(f.tabp||{})['cena|mpg'+k]||0,marca=(f,k,v)=>{f.tabp=f.tabp||{};f.tabp['cena|mpg'+k]=v===undefined?uso(f,k)+1:v};
const paga=(f,n,pm)=>!pm||mcCusto(f,{n,cpm:pm})!==false;
const pvCura=(f,v)=>{f.pv.v=Math.min(D_(f).pvMax,num(f.pv.v)+v)};

/* ---------- passivos ---------- */
const passivo=(n,fn)=>{const ant=PA[n];PA[n]=(f,atr,p)=>CATS.includes(p.s)?fn(f,atr,p):(ant?ant(f,atr,p):{})};
passivo('Precisão Cruel',()=>({critm:1}));
passivo('Otimismo',()=>({'resc:medo':5,'resc:mental':5}));
passivo('Entusiasta de Itens Mágicos',f=>({pm:num(f.mgItens)}));
Object.assign(PA_ROT,{critm:'no multiplicador de crítico','resc:medo':'contra medo','resc:mental':'contra efeitos mentais'});

/* ---------- liga/desliga: [poder, PM, rótulo, efeitos(f), texto, requisito(f)] ---------- */
const armadura=f=>typeof paPes=='function'&&paPes(f);
const arcos=f=>(f.inv||[]).filter(i=>i.tipo=='arma'&&/\barco\b/i.test(i.n));
const LIGA=[
 ['Donzela de Ferro',6,'',f=>[['rd',Math.max(0,A(f,'con'))],['desl',-3]],'ação completa: RD = Con, deslocamento −3 m',f=>armadura(f)?'':'Requer armadura pesada equipada'],
 ['Donzela de Aço',4,'',f=>[['dano',Math.max(0,A(f,'con')),'luta']],'Con no dano corpo a corpo (com escudo)',f=>ligado(f,'Donzela de Ferro')?'':'Ligue a Donzela de Ferro antes'],
 ['Empunhadura Aperfeiçoada',0,'+2',()=>[['dano',2,'luta']],'arma adaptável nas duas mãos'],
 ['Empunhadura Aperfeiçoada',0,'+5',()=>[['dano',5,'luta']],'arma adaptável aumentada ou gigante'],
 ['Bicho do Mato',0,'no ermo',()=>[['def',2],['sk:atle',2],['sk:sobr',2]],'+2 na Defesa, Atletismo e Sobrevivência'],
 ['Nacionalista',0,'na minha região',()=>[['per',2]],'+2 em perícias (fora da região, some à mão só nas perícias da região)'],
 ['Lobo Solitário Revisado',0,'sem aliados por perto',()=>[['per',1],['dano',1],['def',1],['rd',2]],'+1 em perícias, dano e Defesa; RD 2']];
function alterna(f,i){const [n,pm,rot,ef,,req]=LIGA[i],nome=rot?n+' '+rot:n;
 if(ligado(f,nome)){tira(f,nome);if(n=='Donzela de Ferro')tira(f,'Donzela de Aço');return true}
 const e=req&&req(f);if(e){toast(e);return false}
 if(!paga(f,nome,pm))return false;
 if(n=='Empunhadura Aperfeiçoada'){tira(f,n+' +2');tira(f,n+' +5')}
 tira(f,nome);poe(f,nome,ef(f));return true}

/* ---------- usos: {n,pm,rot,txt(f,x),dado(f),pv,aventura,cena,ask(f),fim(f,r,x),req(f)} ---------- */
const U=[];const u=(n,o)=>U.push({n,pm:0,...o});
const dano=(n,pm,d,txt,o)=>u(n,{pm,dado:d,txt,...o});
/* Combate */
u('Defesa Exemplar',{pm:0,rot:'aliado gasta 2 PM',txt:f=>{const e=(f.inv||[]).find(i=>i.eq&&i.tipo=='escudo');return `o aliado adjacente gasta 2 PM: +${e?5+num(e.def):'5 + bônus do escudo'} na Defesa contra o próximo ataque (Combate Defensivo, 1/rodada)`}});
u('Estilo das Três Deusas',{pm:2,rot:'Int no ataque',txt:f=>`+${A(f,'int')} no próximo ataque com espada ou lança (encanto; 1/rodada)`});
u('Estilo das Três Deusas',{pm:2,rot:'Int no dano',txt:f=>`+${A(f,'int')} na próxima rolagem de dano com espada ou lança (encanto; 1/rodada)`});
u('Estilo Yusharii',{pm:2,dado:f=>'1d20+'+D_(f).sk.acro.tot,txt:(f,r)=>`Acrobacia ${r}: Arremesso Múltiplo +${cada(r,10)} vez(es) com as Yushara nesta rodada`});
u('Flechada no Joelho',{pm:1,dado:()=>'1d4',txt:(f,r)=>`crítico à distância: alvo caído e lento por ${r} rodada(s)`});
u('Pegar e Jogar',{pm:3,dado:f=>'1d20+'+D_(f).sk.pont.tot,txt:(f,r)=>`Pontaria ${r} (some os bônus de manobra): ${cada(r,5)}d6 de dano (refaça a conta se somar bônus); cai. Reflexos CD ${cd(f,'for')} reduz à metade e evita cair`});
u('Quebrar Montanhas',{pm:3,txt:()=>'ação padrão, até o fim da cena (arma de impacto): armaduras e construtos sofrem na Defesa o seu multiplicador de crítico; ignora 5 de RD (multiplicado no crítico)'});
u('Sequência Crítica',{pm:2,txt:()=>'dois críticos corpo a corpo no turno: ataque extra; se também for crítico, alvo vulnerável (1/rodada)'});
u('Tanque Armado',{pm:2,txt:()=>'zerou o dano do ataque: ataque corpo a corpo contra o oponente no alcance (1/rodada)'});
u('Varar a Cabeça',{pm:3,txt:f=>`mesmo dano na 1ª criatura atrás da abatida; Reflexos CD ${cd(f,'des')} reduz à metade (1/rodada)`});
/* Destino */
u('Carinho no Bicho',{cena:1,dado:()=>'2d4',txt:(f,r)=>`ação completa: você e o alvo recuperam ${r} PM (os seus já somados)`,fim:(f,r)=>{f.pm.v=Math.min(D_(f).pmMax,num(f.pm.v)+r)}});
u('Cozinha Campestre',{rot:'entre aventuras: Ofício',ask:()=>prompt('Bônus total de Ofício (cozinheiro):','0'),dado:(f,x)=>'1d20+'+num(x),txt:(f,r)=>`T$ ${r} em ingredientes ou mantimentos`});
u('Cozinha Campestre',{rot:'entre aventuras: Sobrevivência',dado:f=>'1d20+'+D_(f).sk.sobr.tot,txt:(f,r)=>`T$ ${r} em ingredientes ou mantimentos`});
u('Fingir de Morto',{pm:2,txt:()=>'indefeso: finge-se de morto (veja a descrição)'});
u('Fingir de Morto',{pm:1,rot:'morto-vivo',txt:()=>'indefeso: finge-se de morto (veja a descrição)'});
u('Professoral',{pm:2,cena:1,dado:f=>'1d20+'+A(f,'int'),txt:(f,r)=>r>=15?`Int ${r}: aliado em alcance curto recebe +1 em um atributo até o fim da cena (sem PV, PM ou perícias)`:`Int ${r}: falhou (CD 15)`});
u('Sobrevivencialista',{rot:'teste de natureza',dado:f=>'1d20+'+D_(f).sk.sobr.tot,txt:(f,r)=>{const s=D_(f).sk.sobr.tot,r2=rolar('1d20+'+s,1).tot;return `Sobrevivência com dois dados (${r} e ${r2}) +2: ${Math.max(r,r2)+2}`}});
/* Tormenta */
u('Alteração Óptica',{rot:'percebido',txt:f=>`Vontade CD ${cd(f,'sab')}: não percebe suas aberrações (Car negativo conta como 0)`});
u('Anulação Arcana',{rot:'magia arcana',txt:f=>`Vontade CD ${cd(f,'sab')+outros(f)} ou a magia falha (PM gastos); depois imune por 1 dia`});
u('Anulação Mágica',{ask:()=>prompt('Quantos encantos o item tem?','1'),pmx:(f,x)=>5*Math.max(1,num(x)),cena:1,txt:f=>`ação padrão: anula o item até o fim da cena; Vontade CD ${cd(f,'sab')} evita (item específico: custo dobrado, pague à parte)`});
u('Armamento Bizarro',{pm:3,rot:'Matéria Vermelha',txt:f=>`some ao Armamento Aberrante; melhorias possíveis: ${cada(outros(f),4)} (+2 PM cada)`});
u('Feto Aberrante',{pm:6,txt:f=>`ação completa: parceiro ${outros(f)>=8?'mestre':outros(f)>=4?'veterano':'iniciante'} (não montaria) até o fim da cena; só um por vez`});
u('Imitação Mística',{pm:4,rot:'magia simulada',txt:f=>`some ao custo da magia escolhida (${cada(torm(f),2)} magia(s) de até 2º círculo; 1/rodada)`});
u('Implante Larval',{pm:6,txt:f=>`lacaio agarrado: Fortitude CD ${cd(f,'sab')} ou controlado (Marionete); libertar-se: Vontade, sofre 1d8 ácido por rodada`});
u('Jardim Fúngico',{pm:1,txt:f=>`até o fim da cena: quem começar o turno a ${m(1.5*cada(outros(f),4))=='0 m'?'seu alcance natural':'seu alcance natural +'+m(1.5*cada(outros(f),4))} perde ${1+cada(outros(f),2)}d6 PV (veneno)`});
u('Patas Aracnídeas',{pm:2,txt:f=>`até o fim da cena: escalada ${m(6+1.5*cada(outros(f),2))}, ignora terreno difícil, conta um tamanho maior no espaço`});
dano('Quelíceras',1,()=>'1d12',(f,r)=>`mordida vira ácido; se acertar, o alvo também perde ${r} PV por veneno`,{rot:'ácido'});
const espinho=f=>passoDano('2d6',cada(outros(f),2));
dano('Revoada de Espinhos',0,espinho,(f,r)=>`até 2 criaturas em alcance curto: ${r} de perfuração + ${torm(f)} de ácido (Sangue Ácido); Reflexos CD ${cd(f,'sab')} reduz à metade`,{pv:6});
u('Tentáculos',{pm:2,txt:f=>`até o fim da cena: membros extras (sem armas); agarrados são puxados, Fortitude CD ${cd(f,'con')} evita`});
u('Vislumbre do Impossível',{pm:3,dado:f=>Math.max(1,cada(torm(f),2))+'d6',req:f=>torm(f)<2?'Precisa de 2 poderes da Tormenta':'',txt:(f,r)=>`${r} psíquico em todos em alcance curto; Vontade CD ${cd(f,'sab')} reduz à metade (ação completa, início da cena)`});
u('Vômito Aberrante',{pm:3,dado:f=>(2+cada(torm(f),2))+'d6',txt:(f,r)=>`cone de 6 m: ${r} de ácido e vulnerável`});
u('Ressurreição Aberrante',{rot:'voltar à vida',aventura:1,ask:()=>confirm('Volta com metade dos PV máximos, 0 PM e perde 1 de Car e 1 de Con PERMANENTEMENTE. Continuar?')?'s':null,
 txt:()=>'volta com metade dos PV e 0 PM; −1 Car e −1 Con (na aba Efeitos); pasmo 1d4 rodadas',
 fim:f=>{poe(f,'Ressurreição Aberrante '+uid(),[['atr:car',-1],['atr:con',-1]],false);f.pv.v=Math.floor(D_(f).pvMax/2);f.pm.v=0;f.pm.t=0}});

function usar(f,i){const o=U[i];if(!tem(f,o.n))return false;
 const k=o.n+(o.rot||'');
 if(o.cena&&o.n!='Anulação Mágica'&&uso(f,k)){toast('Já usado nesta cena');return false}
 if(o.aventura&&(f.mgAv||{})[o.n]){toast('Já usado nesta aventura');return false}
 const e=o.req&&o.req(f);if(e){toast(e);return false}
 const x=o.ask?o.ask(f):undefined;if(x===null)return false;
 if(o.pv&&num(f.pv.v)<o.pv){toast('PV insuficientes');return false}
 const pm=o.pmx?o.pmx(f,x):o.pm;if(!paga(f,o.n,pm))return false;
 if(o.pv)f.pv.v=num(f.pv.v)-o.pv;
 const r=o.dado?rolar(o.dado(f,x),1):null;
 if(o.cena)marca(f,k);if(o.aventura){f.mgAv=f.mgAv||{};f.mgAv[o.n]=1}
 if(o.fim)o.fim(f,r&&r.tot,x);
 logRoll(o.n,o.txt(f,r&&r.tot),r?r.det:'',r?r.tot:'usado');return true}

/* ---------- lembretes com o número já calculado ---------- */
const AV={
 'Barão Alquímico':f=>'preparados e poções de dano: +1 dado; se fabrica poções, CD +1 (+2 se faz de 4º ou 5º círculo)',
 'Ginete Andarilho':()=>'ações de movimento da montaria servem para sacar/guardar; ela usa um item vestido a mais',
 'Empunhadura Lendária':()=>'arma um tamanho maior sem penalidade; até três tamanhos com −5',
 'Estilo das Três Deusas':()=>'arcos: −5 no ataque e no dano (já somado nos arcos equipados)',
 'Alinkunhá Irmão':f=>`alikunhá é parceiro ${nivel(f)>=15?'mestre':'veterano'}`,
 'Crise de Meia-Idade':()=>'adicione o poder ou benefício de origem à ficha e a complicação de idade',
 'Destino Perpétuo':()=>'dobra e acumula os bônus de Ao Sabor do Destino; sem itens de outros, pergaminhos, poções ou magias',
 'Graduado em Medicina':()=>'Medicina como movimento (1/rodada), CD −5, um uso extra por criatura por dia',
 'Instintos Aguçados':()=>'faro (ou Sentidos Aguçados passa a +5 em Percepção); ignora camuflagem leve',
 'Jeitinho Deheoni':()=>'sem penalidade por falta de ferramenta (se já não tinha: +2, ou +3 com a ferramenta)',
 'Elitra Encouraçada':()=>'voo das Asas Insetoides dura até o início do próximo turno (sem armadura nem efeito de movimento)',
 'Imitar a Realidade':()=>'Metamorfose simulada (Sab): pessoal, só humanoide do seu tamanho, 1 dia',
 'Palavra Impronunciável':()=>'Sussurros Insanos simulada (Sab), 1/rodada, só vocalização',
 'Perder a Humanidade':f=>'conta como lefou em pré-requisitos; lefou ou kaijin: resistência a Tormenta +5',
 'Pesadelo':()=>'a penalidade de Repulsivo dura até o inimigo acertar você',
 'Quelíceras':f=>`mordida de Dentes Afiados +${1+cada(outros(f),4)} passo(s) (já no ataque)`};
Object.assign(PGER.MAGIAS,{'Imitar a Realidade':'Metamorfose','Palavra Impronunciável':'Sussurros Insanos'});

/* Quelíceras: mordida de Dentes Afiados com passos a mais */
const n0=PEXT.naturais;
PEXT.naturais=f=>n0(f).map(w=>w.id=='natMordida'&&tem(f,'Quelíceras')?{...w,dano:passoDano(w.dano,1+cada(outros(f),4))}:w);

/* Três Deusas (−5 nos arcos) e Cozinha Campestre (Sab em Ofício (cozinheiro)): mantidos em dia a cada desenho do cartão */
function sincroniza(f){const antes=JSON.stringify([f.ef,f.per,f.mgCoz]);
 const alvo=tem(f,'Estilo das Três Deusas')?arcos(f).filter(i=>i.eq):[],atual=(f.ef||[]).filter(e=>e.pex==chave('arcos'));
 if(atual.map(e=>e.esc).join()!=alvo.flatMap(i=>['i:'+i.id,'i:'+i.id]).join()){tira(f,'arcos');for(const i of alvo){poe(f,'arcos',[['atk',-5,'i:'+i.id],['dano',-5,'i:'+i.id]],false)}}
 const P=f.per||{},id=Object.keys(P).find(i=>P[i].custom&&/cozinh/i.test(P[i].n||''));
 if(tem(f,'Cozinha Campestre')){if(id&&P[id].at!='sab'){f.mgCoz={id,at:P[id].at||P[id].at0||'int'};P[id].at='sab'}}
 else if(f.mgCoz){if(P[f.mgCoz.id])P[f.mgCoz.id].at=f.mgCoz.at;delete f.mgCoz}
 if(JSON.stringify([f.ef,f.per,f.mgCoz])!=antes)save()}

const btn=(a,t,on)=>`<button type="button" class="mini${on?' on':''}" ${a}>${on?'✓ ':''}${esc(t)}</button>`;
function html(f){sincroniza(f);let h='';
 LIGA.forEach(([n,pm,rot,,txt],i)=>{if(!tem(f,n))return;const nome=rot?n+' '+rot:n;h+=`<p class="dica">${btn(`data-mpgl="${i}"`,nome+(pm?` (${pm} PM)`:''),ligado(f,nome))} ${esc(txt)}</p>`});
 const B=U.map((o,i)=>tem(f,o.n)?btn(`data-mpgu="${i}"`,o.n+(o.rot?': '+o.rot:'')+(o.pm?` (${o.pm} PM)`:'')+(o.pv?` (${o.pv} PV)`:'')):'').filter(Boolean);
 if(B.length)h+=`<p class="dica">${B.join(' ')}</p>`;
 if(tem(f,'Entusiasta de Itens Mágicos'))h+=`<p class="dica"><label>Itens mágicos vestidos há mais de 1 dia <input type="number" min="0" max="20" data-mpgi value="${num(f.mgItens)}" style="width:4em"></label> (+1 PM cada)</p>`;
 if(tem(f,'Prática Repetida')){const v=(f.ef||[]).find(e=>e.pex==chave('pratica')),sel=f.mgPr||'';
  h+=`<p class="dica"><label>Prática Repetida <select data-mpgp><option value="">perícia…</option>${PER.filter(p=>p[0]!='luta'&&p[0]!='pont').map(p=>`<option value="${p[0]}"${sel==p[0]?' selected':''}>${esc(p[1])}</option>`).join('')}</select></label> ${btn('data-mpgf','Falhei (+2)')} +${v&&v.on?v.v:0} nesta cena</p>`}
 if(f.mgAv)h+=`<p class="dica">${btn('data-mpgz','↺ Nova aventura (poderes gerais)')}</p>`;
 const L=Object.keys(AV).filter(n=>tem(f,n));
 if(L.length)h+=`<p class="dica">${L.map(n=>`<b>${esc(n)}</b>: ${esc(AV[n](f))}`).join('<br>')}</p>`;
 return h}
const x0=PEXT.html;PEXT.html=f=>x0(f)+html(f);
function falhei(f){if(!f.mgPr){toast('Escolha a perícia');return false}
 const v=(f.ef||[]).find(e=>e.pex==chave('pratica'));
 if(v&&v.on&&v.alvo=='sk:'+f.mgPr)v.v+=2;else{tira(f,'pratica');poe(f,'pratica',[['sk:'+f.mgPr,2]]);f.ef[f.ef.length-1].n='Prática Repetida'}
 return true}
document.addEventListener('click',e=>{const b=e.target.closest('#v-fichas [data-mpgl],#v-fichas [data-mpgu],#v-fichas [data-mpgf],#v-fichas [data-mpgz]'),f=b&&cur();if(!f)return;const d=b.dataset;
 if(d.mpgl!==undefined){if(!alterna(f,+d.mpgl))return}else if(d.mpgu!==undefined){if(!usar(f,+d.mpgu))return}else if(d.mpgz!==undefined)delete f.mgAv;else if(!falhei(f))return;
 save();renderFichas()});
document.addEventListener('change',e=>{if(!e.target.matches||!e.target.matches('#v-fichas [data-mpgi],#v-fichas [data-mpgp]'))return;const f=cur();if(!f)return;
 if(e.target.matches('[data-mpgi]'))f.mgItens=Math.max(0,num(e.target.value));else{f.mgPr=e.target.value;tira(f,'pratica')}
 save();renderFichas()});
const MEUS=new Set([...U.map(o=>o.n),...LIGA.map(o=>o[0]),...Object.keys(AV),'Precisão Cruel','Otimismo','Entusiasta de Itens Mágicos','Prática Repetida','Alterar a Magia','Cálculos Místicos','Magia Corrompida','Magia Rápida']);
window.MITOSPG={LIGA,U,AV,trata:p=>CATS.includes(p.s)&&MEUS.has(p.n)};
})();
